import { test, expect, type Locator } from '@playwright/test'
import { login, USERS } from '../helpers/auth'
import { resetTestData, sql } from '../helpers/db'

// Mode sombre : les réponses de l'élève et les boutons plats restent lisibles (contraste d'au moins 4,5).
const ID = (nomo: string) => sql(`SELECT id FROM personoj WHERE enirnomo='${nomo}'`)
const kontrasto = (l: Locator) => l.evaluate((e) => {
  const rgb = (s: string) => s.match(/[\d.]+/g)!.map(Number)
  const lum = (s: string) => rgb(s).slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    .reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0)
  let f: Element | null = e
  while (f && rgb(getComputedStyle(f).backgroundColor)[3] === 0) f = f.parentElement
  const a = lum(getComputedStyle(e).color), b = f ? lum(getComputedStyle(f).backgroundColor) : 0
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
})

for (const koloro of ['dark', 'light'] as const) {
  test(`réponses de l'élève et boutons lisibles (${koloro})`, async ({ page }) => {
    resetTestData()
    const L = ID('lernanto1')
    sql(`INSERT INTO personoj_lecionoj (dato, persono_id, leciono_id) SELECT NOW(), ${L}, id FROM lecionoj WHERE kurso='CG' AND numero=1`)
    sql(`UPDATE respondoj SET respondo='Via seka', normaligita='via seka', gxusta=0 WHERE persono_id=${L} AND ekzercero_id=2`)
    await page.emulateMedia({ colorScheme: koloro })
    await login(page, USERS.admin)
    for (const p of ['korektiLecionon', 'vidiLecionon']) {
      await page.goto(`${p}.php?numleciono=1&kurso=CG&studanto=${L}`)
      expect(await kontrasto(page.locator('.lernanta-respondo:not(.bona)').first())).toBeGreaterThan(4.5)
      expect(await kontrasto(page.locator('.lernanta-respondo.bona').first())).toBeGreaterThan(4.5)
    }
    await page.goto(`administri.php?celpersono_id=${L}`)
    expect(await kontrasto(page.getByRole('button', { name: 'Envoyer un lien de mot de passe' }))).toBeGreaterThan(4.5)
    if (process.env.DOS) await page.screenshot({ path: `${process.env.DOS}/apres-${koloro}.png`, fullPage: true })
  })
}
