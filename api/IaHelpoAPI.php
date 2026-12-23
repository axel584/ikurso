<?php
// IaHelpoAPI.php - Aide de l'IA pour les correcteurs : l'IA prépare un brouillon de correction, affiché dans le formulaire
// de korektiLecionon.php. Rien n'est écrit dans la leçon de l'élève et aucun mail ne part : le correcteur relit, modifie,
// puis envoie la correction comme d'habitude (ajax/registriKorektadon.php).
// Réservé aux correcteurs à qui un administrateur a donné le réglage IA_HELPO (AgordojAPI), pour leurs élèves.

require_once __DIR__ . "/AgordojAPI.php";
require_once __DIR__ . "/IaKorektadoAPI.php";

class IaHelpoAPI {
    // une demande plus ancienne est considérée comme interrompue (l'appel au modèle dure 300 s au plus)
    const MAKS_MINUTOJ = 6;
    const ERARO = "L'IA n'a pas pu préparer la correction. Réessayez dans quelques minutes ou corrigez la leçon vous-même.";

    private $bdd;
    private $ia;

    public function __construct(PDO $bdd, IaKorektadoAPI $ia) {
        $this->bdd = $bdd;
        $this->ia = $ia;
    }

    // $korektanto : ligne de personoj de la personne connectée. Un administrateur peut aider pour tous les élèves.
    public function rajtas(array $korektanto, int $studanto_id, int $leciono_id): bool {
        if (!in_array($korektanto["rajtoj"], array("K", "A"), true)
            || !(new AgordojAPI($this->bdd))->havasRajton((int)$korektanto["id"], AgordojAPI::IA_HELPO)) {
            return false;
        }
        $demando = $this->bdd->prepare("SELECT l.kurso FROM personoj_lecionoj pl JOIN lecionoj l ON l.id = pl.leciono_id
            WHERE pl.persono_id = ? AND pl.leciono_id = ?");
        $demando->execute(array($studanto_id, $leciono_id));
        $kurso = $demando->fetchColumn();
        if ($kurso === false || !isset(IaKorektadoAPI::KURSOJ[$kurso])) {
            return false;
        }
        if ($korektanto["rajtoj"] === "A") {
            return true;
        }
        $demando = $this->bdd->prepare("SELECT COUNT(*) FROM nuna_kurso WHERE studanto = ? AND kurso = ? AND korektanto = ?");
        $demando->execute(array($studanto_id, $kurso, $korektanto["id"]));
        return $demando->fetchColumn() > 0;
    }

    // Prépare un brouillon. Renvoie la même chose que stato().
    public function helpi(int $korektanto_id, int $studanto_id, int $leciono_id): array {
        $nuna = $this->stato($korektanto_id, $studanto_id, $leciono_id);
        if ($nuna["stato"] === "atendas") {
            return $nuna; // double clic ou page rechargée : pas de second appel payant
        }
        if ($this->ia->limoAtingita()) {
            return array("stato" => "malsukcesis", "mesagxo" => "L'aide de l'IA a atteint sa limite pour aujourd'hui. Elle sera de nouveau disponible demain.");
        }
        $this->bdd->exec("UPDATE ia_helpoj SET korektado = NULL WHERE korektado IS NOT NULL AND kreita < NOW() - INTERVAL 1 DAY");
        $this->bdd->prepare("INSERT INTO ia_helpoj (korektanto_id, persono_id, leciono_id, modelo, kreita) VALUES (?, ?, ?, ?, NOW())")
            ->execute(array($korektanto_id, $studanto_id, $leciono_id, $this->ia->modelo()));
        $id = (int)$this->bdd->lastInsertId();

        $rezulto = $this->ia->malneto($studanto_id, $leciono_id);
        $this->bdd->prepare("UPDATE ia_helpoj SET stato = ?, kosto = ?, sekundoj = ?, eraro = ?, korektado = ? WHERE id = ?")
            ->execute(array(
                $rezulto["korektado"] !== null ? "farita" : "malsukcesis",
                $rezulto["kosto"],
                $rezulto["sekundoj"],
                $rezulto["eraro"] !== null ? mb_substr($rezulto["eraro"], 0, 2000) : null,
                $rezulto["korektado"] !== null ? json_encode($rezulto["korektado"], JSON_UNESCAPED_UNICODE) : null,
                $id,
            ));
        return $this->stato($korektanto_id, $studanto_id, $leciono_id);
    }

    // Dernière demande de ce correcteur pour cette leçon :
    // ['stato' => 'neniu' | 'atendas' | 'farita' | 'malsukcesis', 'korektado' => brouillon, 'mesagxo' => pour le correcteur]
    public function stato(int $korektanto_id, int $studanto_id, int $leciono_id): array {
        $demando = $this->bdd->prepare("SELECT stato, korektado, kreita < NOW() - INTERVAL ".self::MAKS_MINUTOJ." MINUTE AS malnova
            FROM ia_helpoj WHERE korektanto_id = ? AND persono_id = ? AND leciono_id = ? ORDER BY id DESC LIMIT 1");
        $demando->execute(array($korektanto_id, $studanto_id, $leciono_id));
        $vico = $demando->fetch(PDO::FETCH_ASSOC);
        if (!$vico) {
            return array("stato" => "neniu");
        }
        if ($vico["stato"] === "farita" && $vico["korektado"] !== null) {
            return array("stato" => "farita", "korektado" => json_decode($vico["korektado"], true));
        }
        if ($vico["stato"] === "atendas" && !$vico["malnova"]) {
            return array("stato" => "atendas");
        }
        return array("stato" => "malsukcesis", "mesagxo" => self::ERARO);
    }
}
