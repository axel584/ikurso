import { execFileSync } from 'node:child_process'
import { test, expect, type Page } from '@playwright/test'
import { login, USERS } from '../helpers/auth'
import { resetTestData, sql } from '../helpers/db'
import { clearMails, waitForMail } from '../helpers/mailhog'

// Aide de l'IA pour les correcteurs (IaHelpoAPI) : droit donné par un administrateur, brouillon relu puis envoyé par
// le correcteur. Le modèle n'est jamais appelé : la réponse est simulée dans le navigateur ou dans une sous-classe PHP.
const ID = (nomo: string) => sql(`SELECT id FROM personoj WHERE enirnomo='${nomo}'`)
const LECIONO_ID = () => sql("SELECT id FROM lecionoj WHERE kurso='CG' AND numero=1")
const RESPONDO_ID = () => sql(`SELECT MIN(id) FROM respondoj WHERE persono_id=${ID('lernanto1')} AND ekzercero_id=2`)
const rajto = () => sql(`SELECT rajto FROM personoj_agordoj WHERE persono_id=${ID('korektanto1')} AND agordo='IA_HELPO'`)
const donuRajton = (nomo = 'korektanto1') =>
  sql(`INSERT INTO personoj_agordoj (persono_id, agordo, rajto, dato) VALUES (${ID(nomo)}, 'IA_HELPO', 1, NOW()) ON DUPLICATE KEY UPDATE rajto=1`)
const pagxo = () => `korektiLecionon.php?numleciono=1&kurso=CG&studanto=${ID('lernanto1')}`
const peto = () => ({ studanto_id: ID('lernanto1'), leciono_id: LECIONO_ID() })

function php(kodo: string): string {
  return execFileSync('docker', ['exec', '-w', '/var/www/html', process.env.WEB_CONTAINER ?? 'ikurso_php', 'php', '-r', kodo], { encoding: 'utf8' }).trim()
}

test.beforeEach(async () => {
  resetTestData()
  sql("DELETE FROM personoj_agordoj WHERE agordo='IA_HELPO'")
  const lernanto = ID('lernanto1')
  sql(`DELETE FROM personoj_lecionoj WHERE persono_id=${lernanto}`)
  sql(`INSERT INTO personoj_lecionoj (dato, persono_id, leciono_id) VALUES (NOW(), ${lernanto}, ${LECIONO_ID()})`)
  sql(`INSERT INTO nuna_kurso (ekdato, lastdato, korektanto, studanto, kurso, nunleciono, stato) VALUES (NOW(), NOW(), ${ID('korektanto1')}, ${lernanto}, 'CG', 1, 'K')`)
  sql(`UPDATE respondoj SET respondo='Via biskvito seka', normaligita='via biskvito seka', gxusta=0 WHERE id=${RESPONDO_ID()}`)
  await clearMails()
})

test.afterAll(() => {
  sql("DELETE FROM personoj_agordoj WHERE agordo='IA_HELPO'")
  resetTestData()
})

async function simuli(page: Page, respondo: object) {
  await page.route('**/ajax/petiIaHelpon.php*', (route) => route.fulfill({ json: respondo }))
}
const malneto = () => ({
  stato: 'farita',
  korektado: {
    respondoj: [{ id: Number(RESPONDO_ID()), gxusta: false, korekto: 'Via biskvito estas seka.<br>Il manque le verbe.', poentoj: null }],
    konkludo: '<p>Bravo, continuez.</p>',
  },
})

test("l'administrateur donne puis retire l'aide de l'IA à un correcteur", async ({ page }) => {
  await login(page, USERS.admin)
  await page.goto(`administri.php?celpersono_id=${ID('lernanto1')}`)
  await expect(page.locator('input[name="ia_helpo"]')).toHaveCount(0) // pas pour un élève
  await page.goto(`administri.php?celpersono_id=${ID('korektanto1')}`)
  const kazo = page.locator('input[name="ia_helpo"]')
  await expect(kazo).not.toBeChecked()
  await kazo.check({ force: true })
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.locator('.card-panel', { hasText: 'correctement mise à jour' })).toBeVisible()
  expect(rajto()).toBe('1')
  await expect(kazo).toBeChecked()
  await kazo.uncheck({ force: true })
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.locator('.card-panel', { hasText: 'correctement mise à jour' })).toBeVisible()
  expect(rajto()).toBe('0')
})

test("sans le droit : pas de bouton, et l'appel direct est refusé", async ({ page }) => {
  expect((await page.request.post('ajax/petiIaHelpon.php', { form: peto() })).status()).toBe(401)
  await login(page, USERS.korektanto)
  await page.goto(pagxo())
  await expect(page.locator('#registriKorektadon_button')).toBeVisible()
  await expect(page.locator('#iaHelpo_button')).toHaveCount(0)
  expect((await page.request.post('ajax/petiIaHelpon.php', { form: peto() })).status()).toBe(403)
  // avec le droit, mais pour l'élève d'un autre correcteur
  donuRajton()
  expect((await page.request.get('ajax/petiIaHelpon.php', { params: peto() })).status()).toBe(200)
  sql(`UPDATE nuna_kurso SET korektanto=${ID('administranto')} WHERE studanto=${ID('lernanto1')}`)
  expect((await page.request.post('ajax/petiIaHelpon.php', { form: peto() })).status()).toBe(403)
  await page.goto(pagxo())
  await expect(page.locator('#iaHelpo_button')).toHaveCount(0)
})

test('un élève est refusé, même avec le réglage', async ({ page }) => {
  donuRajton('lernanto1')
  await login(page, USERS.lernanto)
  expect((await page.request.post('ajax/petiIaHelpon.php', { form: peto() })).status()).toBe(403)
})

test('le brouillon remplit le formulaire, le correcteur le modifie puis l’envoie', async ({ page }) => {
  donuRajton()
  await login(page, USERS.korektanto)
  await page.goto(pagxo())
  await simuli(page, malneto())
  await page.locator('#iaHelpo_button').click()
  await expect(page.locator('#ia_helpo_mesagxo')).toContainText('relisez-la')

  const ujo = (nomo: string) => page.locator('.trumbowyg-box', { has: page.locator(`textarea[name="${nomo}"]`) }).locator('.trumbowyg-editor')
  await expect(ujo(`korekto${RESPONDO_ID()}`)).toBeVisible()
  await expect(ujo(`korekto${RESPONDO_ID()}`)).toContainText('Il manque le verbe.')
  // rien n'est enregistré avant l'envoi
  expect(sql(`SELECT COALESCE(korekto,'') FROM respondoj WHERE id=${RESPONDO_ID()}`)).toBe('')
  expect(sql(`SELECT korektita FROM personoj_lecionoj WHERE persono_id=${ID('lernanto1')}`)).toBe('0')

  await ujo('konkludo').click()
  await page.keyboard.press('Control+End')
  await page.keyboard.type(' Amike, Klara')
  await page.locator('#registriKorektadon_button').click()
  await page.waitForURL(/vidiLecionon\.php/)
  expect(sql(`SELECT korekto FROM respondoj WHERE id=${RESPONDO_ID()}`)).toContain('Il manque le verbe.')
  const konkludo = sql(`SELECT konkludo FROM personoj_lecionoj WHERE persono_id=${ID('lernanto1')}`)
  expect(konkludo).toContain('Bravo, continuez.')
  expect(konkludo).toContain('Amike, Klara')
  await waitForMail('lernanto1@mailinator.com', 'Votre leçon a été corrigée')
})

test('un texte déjà écrit n’est remplacé qu’après confirmation', async ({ page }) => {
  donuRajton()
  sql(`UPDATE personoj_lecionoj SET konkludo='<p>Mon texte</p>' WHERE persono_id=${ID('lernanto1')}`)
  await login(page, USERS.korektanto)
  await page.goto(pagxo())
  await simuli(page, malneto())
  const konkludo = page.locator('textarea[name="konkludo"]')
  await page.locator('#iaHelpo_button').click()
  await page.getByRole('button', { name: 'Annuler' }).click()
  await expect(konkludo).toHaveValue(/Mon texte/)
  await page.locator('#iaHelpo_button').click()
  await page.getByRole('button', { name: 'Remplacer' }).click()
  await expect(konkludo).toHaveValue(/Bravo, continuez/)
})

test('en cas d’échec, le correcteur est prévenu et peut corriger lui-même', async ({ page }) => {
  donuRajton()
  await login(page, USERS.korektanto)
  await page.goto(pagxo())
  await simuli(page, { stato: 'malsukcesis', mesagxo: "L'IA n'a pas pu préparer la correction." })
  await page.locator('#iaHelpo_button').click()
  await expect(page.locator('#ia_helpo_mesagxo')).toContainText("n'a pas pu")
  await expect(page.locator('#registriKorektadon_button')).not.toHaveClass(/disabled/)
})

test('côté serveur : le brouillon et son coût sont gardés, la leçon ne change pas, le plafond est respecté', () => {
  const helpi = (limo: string) => JSON.parse(php(`
    include "db.inc.php"; include "util.php"; require_once "api/IaHelpoAPI.php";
    class Simulita extends IaKorektadoAPI { protected function peti(array $p): array {
      $r = array(); foreach ($p["ekzercoj"] as $e) { foreach ($e["demandoj"] as $d) {
        $r[] = array("id" => $d["id"], "gxusta" => $d["respondo"] !== "Via biskvito seka", "korekto" => $d["respondo"] === "Via biskvito seka" ? "Manque <estas>" : "", "poentoj" => 0); } }
      return array("sekundoj" => 1.5, "respondo" => array("usage" => array("cost" => 0.004), "choices" => array(array("message" => array("content" => json_encode(array("respondoj" => $r, "konkludo" => "Bravo"))))))); } }
    echo json_encode((new IaHelpoAPI($bdd, new Simulita($bdd, "", "x", null, ${limo})))->helpi(${ID('korektanto1')}, ${ID('lernanto1')}, ${LECIONO_ID()}));`))
  const antauxe = sql(`SELECT MD5(GROUP_CONCAT(id, gxusta, COALESCE(korekto,'') ORDER BY id)) FROM respondoj`)
  const unua = helpi('1.0')
  expect(unua.stato).toBe('farita')
  expect(unua.korektado.konkludo).toBe('<p>Bravo</p>')
  expect(unua.korektado.respondoj.find((r: { id: number }) => r.id === Number(RESPONDO_ID()))).toMatchObject({ gxusta: false, korekto: 'Manque &lt;estas&gt;' })
  expect(sql('SELECT stato, kosto FROM ia_helpoj')).toBe('farita\t0.004000')
  expect(sql(`SELECT MD5(GROUP_CONCAT(id, gxusta, COALESCE(korekto,'') ORDER BY id)) FROM respondoj`)).toBe(antauxe)
  expect(sql(`SELECT korektita FROM personoj_lecionoj WHERE persono_id=${ID('lernanto1')}`)).toBe('0')
  expect(helpi('0.004').mesagxo).toContain('limite')
  expect(sql('SELECT COUNT(*) FROM ia_helpoj')).toBe('1')
})
