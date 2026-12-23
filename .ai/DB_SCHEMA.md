# Schéma de la base de données — Ikurso

Base de données MySQL/MariaDB. Encodage principal : `utf8` / `utf8mb4`.

---

## Tables

### `personoj` — Utilisateurs

Tous les comptes du système (étudiants, correcteurs, administrateurs).

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant unique |
| `ekdato` | DATE NOT NULL | Date d'inscription |
| `lasteniro` | TIMESTAMP | Dernière connexion |
| `sekso` | CHAR(1) | Sexe |
| `familinomo` | VARCHAR(32) | Nom de famille |
| `personnomo` | VARCHAR(32) | Prénom |
| `enirnomo` | VARCHAR(32) UNIQUE NOT NULL | Nom d'utilisateur (login) |
| `adreso1` | VARCHAR(128) | Adresse ligne 1 |
| `adreso2` | VARCHAR(128) | Adresse ligne 2 |
| `posxtkodo` | VARCHAR(6) | Code postal |
| `urbo` | VARCHAR(32) | Ville |
| `lando` | VARCHAR(2) | Code pays |
| `latitudo` | FLOAT(8,6) | Latitude géographique |
| `longitudo` | FLOAT(8,6) | Longitude géographique |
| `retadreso` | VARCHAR(128) NOT NULL | Adresse e-mail |
| `nova_retadreso` | VARCHAR(128) NULL | Nouvelle adresse demandée par l'élève, en attente de validation (#1107, sql/86) ; `retadreso` ne change qu'au clic sur le lien |
| `nova_retadreso_sxlosilo` | CHAR(64) NULL | Clé du lien de validation (aléatoire, hexadécimal), exclue de l'export |
| `nova_retadreso_dato` | DATETIME NULL | Date de la demande ; le lien vaut 7 jours (`RetadresoAPI::VALIDECO_TAGOJ`) |
| `google_id` | VARCHAR(64) UNIQUE NULL | Compte Google relié (« sub » du jeton d'identité), pour « Continuer avec Google » (#119, sql/89, `api/GoogleAPI.php`) |
| `enirnomo_elektota` | TINYINT(1) | 1 tant que l'élève inscrit par Google n'a pas choisi son identifiant (`enirnomo` provisoire `google_…`, page `elektiIdentigilon.php`) |
| `naskigxdato` | DATE | Date de naissance |
| `rajtoj` | ENUM('P','S','K','A','I','G') | Rôle : P=?, S=Étudiant, K=Correcteur, A=Admin, I=?, G=Invité sans compte (#1092, voir `api/GastoAPI.php`) |
| `kialo` | TEXT | Raison de l'inscription |
| `noto` | TEXT | Notes internes |
| `maksimumo` | INT | Nombre max d'étudiants (pour correcteurs) |
| `kurso` | VARCHAR(2) | Code du cours actuel |
| `videbla` | ENUM('J','N') | Profil visible (J=oui, N=non) |
| `stop_info` | ENUM('J','N') | Désabonné des infos |
| `stop_rappel` | ENUM('J','N') | Désabonné des rappels |
| `aktivigo` | VARCHAR(40) | Token d'activation du compte |
| `aktivigita` | TINYINT(1) | Compte activé (0/1) |
| `pasvorto_md5` | VARCHAR(40) | Mot de passe hashé (MD5) |
| `saviezvous` | INT | Compteur "le saviez-vous" |

---

### `kursoj` — Cours

Liste des cours disponibles.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK | Identifiant |
| `kodo` | CHAR(2) | Code cours (ex : `cg`, `ge`, `pp`) |
| `nomo` | VARCHAR(64) NOT NULL | Nom du cours |

---

### `lecionoj` — Leçons

Leçons appartenant à un cours.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `numero` | INT NOT NULL | Numéro de la leçon dans le cours |
| `titolo` | VARCHAR(64) | Titre de la leçon |
| `retpagxo` | VARCHAR(50) | Chemin vers la page web de la leçon |
| `kurso` | VARCHAR(2) NOT NULL | Code du cours parent |
| `unua` | TINYINT(1) | Est la première leçon du cours (0/1) |
| `lasta` | TINYINT(1) | Est la dernière leçon du cours (0/1) |

---

### `lecioneroj` — Sections de leçon

Sections (parties) composant une leçon.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `leciono_id` | INT | Référence vers `lecionoj.id` |
| `titolo` | TEXT | Titre de la section |
| `tipo` | ENUM('VORTARO','QCM','TEKSTO','EKZERCARO') | Type de section |
| `enhavo` | TEXT | Contenu HTML de la section (voir ci-dessous) |
| `ordo` | INT | Ordre d'affichage dans la leçon |
| `unua` | TINYINT(1) | Première section de la leçon |
| `lasta` | TINYINT(1) | Dernière section de la leçon |
| `dauxro` | INT | Durée estimée (secondes) |
| `android` | TINYINT(1) | Disponible dans l'appli Android |

#### Contenu `enhavo` (#1087)

Les trois cours, en 10 leçons (`CG`), Gerda malaperis (`GR`) et Paŝoj al plena posedo (`PP`), sont affichés depuis `enhavo` : `fr/cge/lec01.php` à `lec10.php`, `fr/gerda/cxap01.php` à `cxap25.php`, `ekzameno_a2.php` et `eo/ppp/pasxo01.php` à `pasxo30.php` ne font qu'inclure le gabarit `leciono.inc.php` de leur dossier, qui appelle `montriLecioneron()` (`webui.inc.php`). Le contenu a été extrait des anciens fichiers par `sql/eltiri-enhavon.php` (`sql/55` à `57`).

- HTML seulement : ni PHP ni JavaScript (`<script>`, `onclick`…). Classes du site (Materialize et `ikurso.css`) : `p.parto`, `.eo`, `.row` / `.col`, `fieldset.vortoj`, `.vortlisto`, `table.bordered`, `a.sm2_button` (bouton de lecture d'un son), `.noprint` / `.onlyprint`, etc.
- Images, sons et liens internes : adresse relative à la racine du site (`fr/son/vortoj/…mp3`, `fr/cge/bildoj/…`, `memoriVortojn.php`). À l'affichage, `href` et `src` reçoivent le préfixe `$vojo` de la page ; les adresses `https:`, `mailto:`, `#…` et `/…` sont laissées telles quelles.
- Marqueurs remplacés à l'affichage :
  - `##EKZERCO:N##` : l'exercice `ekzercoj.id = N`, avec les réponses de l'élève ; `##EKZERCO:N:eo##` le présente en espéranto (consignes, aide à la saisie), comme dans Paŝoj ;
  - `##QCM:[…]##` et `##QCM_BILDOJ:[…]##` : un QCM, questions en JSON (`question` ou `bildo`/`url`/`auteur`, `propositions`, `indices`, `reponse` à partir de 1) ;
  - `##RESUMO##` : le récapitulatif de la leçon avant l'envoi (dernière section) ;
  - `<!--se nekonektita-->…<!--alie-->…<!--/se-->` : texte pour le visiteur ou l'invité sans compte, puis (facultatif) pour l'élève connecté.

---

### `ekzercoj` — Exercices

Exercices rattachés à une section de leçon.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `komando` | TEXT NOT NULL | Consigne de l'exercice |
| `lecionero_id` | INT NOT NULL | Référence vers `lecioneroj.id` |
| `komando_detalo` | TEXT | Détail de la consigne |
| `ekzemplo` | TEXT | Exemple |
| `typo` | ENUM | Type d'exercice (voir valeurs ci-dessous) |
| `x2u` | TINYINT(1) NOT NULL | Exercice x2u (double points ?) |
| `korektebla` | TINYINT(1) NOT NULL | Nécessite une correction manuelle |

**Valeurs de `typo` :** `traduko-1`, `traduko-2`, `traduko-3`, `verkado-1` à `verkado-6`, `stelo-1`, `stelo-2`, `truoj-1`, `truoj-2`, `kompletigu`, `ordigu`, `elektu`, `plenigu`, `elektlisto`

Les types `plenigu` et `elektlisto` (#1056) affichent chaque question sur une seule ligne, les champs à l'intérieur de la phrase :
- `plenigu` : chaque `*` de `demando` devient un petit champ de saisie (« La kato est* granda. ») ;
- `elektlisto` : chaque `[as/is/os]` de `demando` devient un menu déroulant avec ces choix (« La kato est[as/is/os] granda. »).

La réponse enregistrée dans `respondoj.respondo` est la phrase complète reconstituée (« La kato estas granda. ») : `normaligita` contient donc les phrases attendues, comme pour `stelo-1`.

---

### `ekzerceroj` — Questions d'exercice

Questions individuelles composant un exercice.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `ekzerco_id` | INT NOT NULL | Référence vers `ekzercoj.id` |
| `kodo` | VARCHAR(10) NOT NULL | Code interne |
| `numero` | INT NOT NULL | Numéro d'ordre |
| `demando` | TEXT NOT NULL | Énoncé de la question |
| `respondmodelo` | TEXT | Réponse modèle (attendue) |
| `respondo` | TEXT | Réponse alternative |
| `normaligita` | TEXT | Forme normalisée de la réponse (pour comparaison) |
| `bildo` | VARCHAR(64) NOT NULL | Chemin d'une image associée |
| `forigita` | TINYINT(1) | Supprimé logiquement (0/1) |
| `korektebla` | TINYINT(1) | Nécessite une correction manuelle |
| `poentoj` | INT | Points attribués pour cette question |

---

### `respondoj` — Réponses des étudiants

Réponses saisies par les étudiants aux questions des exercices.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `dato` | TIMESTAMP | Date/heure de la réponse |
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `lecionero_id` | INT | Référence vers `lecioneroj.id` |
| `ekzercero_id` | INT | Référence vers `ekzerceroj.id` |
| `kodo` | VARCHAR(40) | Code de l'exercice |
| `komando` | TEXT | Consigne au moment de la réponse |
| `demando` | TEXT | Question posée |
| `respondo` | TEXT | Réponse de l'étudiant |
| `normaligita` | TEXT | Forme normalisée de la réponse |
| `forigita` | TINYINT(1) | Supprimé logiquement |
| `gxusta` | TINYINT(1) | Réponse correcte (NULL=non corrigé, 0=faux, 1=vrai) |
| `korekto` | TEXT | Commentaire de correction du correcteur |

Index : `persono_ekzercero` (`persono_id`, `ekzercero_id`) et `ekzercero` (`ekzercero_id`) (#1093).

---

### `nuna_kurso` — Inscription et progression en cours

Suivi de la progression d'un étudiant dans un cours.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `ekdato` | DATE NOT NULL | Date de début |
| `findato` | DATE | Date de fin |
| `stato` | ENUM('N','K','F','H') | État : N=Normal, K=?, F=Fini, H=? |
| `lastdato` | DATE NOT NULL | Date de dernière activité |
| `korektanto` | INT NOT NULL | Correcteur actuel (`personoj.id`) |
| `pasintakorektanto` | INT | Ancien correcteur |
| `studanto` | INT NOT NULL | Étudiant (`personoj.id`) |
| `nunleciono` | INT | Leçon actuelle (`lecionoj.id`) |
| `kurso` | CHAR(2) | Code du cours |

---

### `korektebla_kurso` — Affectation correcteur/cours

Indique quels cours un correcteur peut encadrer et le nombre max d'étudiants.

| Colonne | Type | Description |
|---|---|---|
| `korektanto` | INT NOT NULL | Correcteur (`personoj.id`) |
| `kurso` | CHAR(2) NOT NULL | Code du cours |
| `kiom_lernantoj` | INT | Nombre max d'étudiants (défaut : 3) |

---

### `personoj_lecionoj` — Suivi des leçons par utilisateur

Enregistre la progression d'un étudiant pour chaque leçon.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `dato` | TIMESTAMP | Date de mise à jour |
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `leciono_id` | INT NOT NULL | Référence vers `lecionoj.id` |
| `komentario` | TEXT | Commentaire général |
| `enkonduko` | TEXT | Texte d'introduction |
| `konkludo` | TEXT | Texte de conclusion |
| `korektita` | TINYINT(1) | Leçon corrigée par le correcteur |

---

### `personoj_lecioneroj` — Suivi des sections par utilisateur

Enregistre les points et la progression sur chaque section.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `ekdato` | TIMESTAMP | Date de début de la section |
| `dato` | TIMESTAMP | Date de dernière mise à jour |
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `lecionero_id` | INT NOT NULL | Référence vers `lecioneroj.id` |
| `poentoj` | INT | Points obtenus |

---

### `komentoj` — Commentaires correcteur/étudiant

Messages échangés entre un étudiant et son correcteur.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `studanto` | INT NOT NULL | Étudiant (`personoj.id`) |
| `korektanto` | INT NOT NULL | Correcteur (`personoj.id`) |
| `dato` | DATE NOT NULL | Date du commentaire |
| `teksto` | TEXT | Contenu du commentaire |

---

### `vortoj` — Vocabulaire

Mots de vocabulaire associés à des sections de leçon.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `eo` | VARCHAR(128) NOT NULL | Mot en espéranto |
| `fr` | VARCHAR(128) NOT NULL | Traduction française |
| `tipo` | ENUM | Catégorie grammaticale |
| `lecionero_id` | INT NOT NULL | Section associée (`lecioneroj.id`) |

**Valeurs de `tipo` :** `adj`, `adv`, `conjonction`, `expression`, `interjection`, `nom`, `nombre`, `phrase`, `pronom`, `préfixe`, `préposition`, `verbe`

---

### `personoj_vortoj` — Progression vocabulaire par utilisateur

Suivi de la révision des mots (système de répétition espacée).

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `vorto_id` | INT NOT NULL | Référence vers `vortoj.id` |
| `nombrilo` | INT NOT NULL | Compteur de révisions |
| `venontaFojo` | DATETIME NOT NULL | Prochaine révision planifiée |
| `lastfojo` | TIMESTAMP | Dernière révision |

---

### `personoj_vortoj_respondoj` — Historique des réponses vocabulaire

| Colonne | Type | Description |
|---|---|---|
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `vorto_id` | INT NOT NULL | Référence vers `vortoj.id` |
| `dato` | TIMESTAMP | Date de la réponse |
| `bona` | TINYINT(1) NOT NULL | Réponse correcte (0/1) |
| `respondo` | VARCHAR(128) NOT NULL | Réponse saisie |

Index : `persono_index` (`persono_id`), `vorto_index` (`vorto_id`), `dato` (`dato`).

---

### `tekstoj` — Textes à lire

Textes en espéranto proposés à la lecture.

| Colonne | Type | Description |
|---|---|---|
| `id` | VARCHAR(64) PK | Identifiant (slug) |
| `ekdato` | DATETIME | Date de création |
| `titolo` | VARCHAR(1024) NOT NULL | Titre |
| `auxtoro` | VARCHAR(128) NOT NULL | Auteur |
| `arthur_id` | INT | Référence auteur interne |
| `fonto` | VARCHAR(1024) | Source / URL d'origine |
| `sono` | VARCHAR(1024) | URL du fichier audio |
| `leganto` | VARCHAR(1024) | Nom du lecteur audio |
| `nivelo` | INT | Niveau de difficulté |
| `vortoj` | INT | Nombre de mots |
| `kolekto` | VARCHAR(64) | Collection d'appartenance |
| `etikedoj` | VARCHAR(1024) | Étiquettes/tags (format libre) |
| `teksto` | MEDIUMTEXT | Texte brut |
| `enhavo` | MEDIUMTEXT | Contenu HTML formaté |
| `aktiva` | TINYINT NOT NULL | Texte publié (0/1) |

---

### `legitajxoj` — Sessions de lecture

Enregistre chaque session de lecture d'un texte par un utilisateur.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `teksto_id` | VARCHAR(64) NOT NULL | Référence vers `tekstoj.id` |
| `komenc_timestamp` | DATETIME NOT NULL | Début de la session |
| `fin_timestamp` | DATETIME | Fin de la session |
| `legad_tempo` | INT | Temps de lecture en secondes |
| `noto` | TINYINT | Note de 1 à 5 |
| `komentaro` | TEXT | Commentaire libre |
| `kreita_je` | DATETIME | Date de création |
| `modifita_je` | DATETIME | Date de modification |

Contrainte d'unicité : `(persono_id, teksto_id, komenc_timestamp)`

---

### `legotajxoj` — Liste de lecture (à lire)

Textes marqués "à lire" par un utilisateur.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `teksto_id` | VARCHAR(64) NOT NULL | Référence vers `tekstoj.id` |
| `kreita_je` | DATETIME | Date d'ajout |
| `modifita_je` | DATETIME | Date de modification |

Contrainte d'unicité : `(persono_id, teksto_id)`

---

### `takso_leciono` — Évaluations de leçons

Notes laissées par les étudiants sur les leçons.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `dato` | TIMESTAMP | Date de l'évaluation |
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `leciono_id` | INT NOT NULL | Référence vers `lecionoj.id` |
| `intereso` | INT NOT NULL | Note d'intérêt |
| `malfacileco` | INT NOT NULL | Note de difficulté |
| `komento` | TEXT NOT NULL | Commentaire libre |

---

### `eventoj` — Événements

Événements culturels ou associatifs.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `persono_id` | INT NOT NULL | Créateur (`personoj.id`) |
| `komenco` | DATE NOT NULL | Date de début |
| `fino` | DATE | Date de fin |
| `tipo` | ENUM('France','Europe','Ailleurs','Événements mondiaux') | Portée géographique |
| `priskribo` | TEXT NOT NULL | Description |
| `lando` | VARCHAR(100) NOT NULL | Pays |
| `departemento` | INT | Département (France) |
| `url` | TEXT NOT NULL | URL de l'événement |
| `mail` | TEXT NOT NULL | Contact e-mail |

---

### `protokolo` — Journal d'activité

Log des actions utilisateurs.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `persono_id` | INT | Utilisateur concerné |
| `horo` | DATETIME | Date/heure de l'action |
| `ip` | VARCHAR(32) | Adresse IP |
| `kategorio` | VARCHAR(32) | Catégorie de l'action |
| `teksto` | TEXT | Description de l'action |

---

### `rajtoj` — Droits / Rôles

Table de référence des rôles disponibles.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK | Identifiant |
| `kodo` | CHAR(3) NOT NULL | Code du rôle |
| `nomo` | VARCHAR(64) NOT NULL | Libellé |

---

### `landoj` — Pays

Table de référence des pays.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK | Identifiant |
| `kodo` | VARCHAR(2) NOT NULL | Code ISO pays |
| `nomo` | VARCHAR(64) NOT NULL | Nom du pays |

---

### `monatoj` — Mois

Table de référence des mois (libellés localisés).

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `kodo` | VARCHAR(2) NOT NULL | Code du mois |
| `nomo` | VARCHAR(64) NOT NULL | Nom du mois |

---

### `saviezvous` — Liste des « Le saviez-vous »

Un texte par ligne (#891). Le contenu est dans `mails/saviezvousNNN.html` et le titre dans `mails/saviezvousNNN.txt` ; l'envoi (`api/SaviezvousAPI.php`, `cron/rappel.php`) lit les fichiers, pas cette table. Les envois par élève sont dans `personoj.saviezvous_senditaj`.

| Colonne | Type | Description |
|---|---|---|
| `numero` | SMALLINT UNSIGNED PK | Numéro du texte (NNN du nom de fichier) |
| `titolo` | VARCHAR(255) NOT NULL | Titre, objet du mail après « Le Saviez-vous : » |

### `renovigaj_sxlosiloj` — Refresh tokens de l'application mobile

Un jeton par connexion de l'application (#1088, `api/RenovigajSxlosilojAPI.php`). InnoDB. Le jeton lui-même n'est jamais gardé.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `persono_id` | INT NOT NULL | Référence vers `personoj.id` |
| `hakajxo` | CHAR(64) NOT NULL UNIQUE | Empreinte SHA-256 du jeton |
| `kreita` | DATETIME NOT NULL | Création |
| `eksvalidigxo` | DATETIME NOT NULL | Expiration (60 jours) |
| `uzita` | DATETIME NULL | Échangé contre un nouveau jeton (rotation) ; un jeton déjà échangé qui revient fait révoquer tous ceux de la personne |
| `revokita` | DATETIME NULL | Révoqué (déconnexion ou vol probable) |

---

### `ia_korektadoj` — Leçons envoyées au correcteur IA

Une ligne par leçon envoyée au compte `ia-korektanto` (#1130, `api/IaKorektadoAPI.php`, corrigées par `cron/ia_korektado.php`). InnoDB. Un nouvel envoi de la même leçon remet la ligne en attente.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `persono_id` | INT NOT NULL | Élève (`personoj.id`) ; UNIQUE avec `leciono_id` |
| `leciono_id` | INT NOT NULL | Leçon (`lecionoj.id`) |
| `stato` | VARCHAR(12) | `atendas` (à corriger), `farita` (corrigée), `malsukcesis` (échec après 3 essais ou cours non pris en charge : administrateurs prévenus par mail, relance par `php cron/ia_korektado.php --relancer`), `transdonita` (un administrateur a attribué un autre correcteur à l'élève), `malplena` (aucune réponse) |
| `provoj` | INT | Nombre d'essais |
| `modelo` | VARCHAR(100) | Modèle OpenRouter |
| `provizanto` | VARCHAR(100) | Fournisseur qui a répondu |
| `kosto` | DECIMAL(10,6) | Coût en dollars, essais ratés compris |
| `tokens_eniro`, `tokens_eliro` | INT | Tokens envoyés et reçus |
| `sekundoj` | DECIMAL(6,1) | Durée de l'appel |
| `eraro` | TEXT | Dernière erreur |
| `kreita` | DATETIME NOT NULL | Mise en attente |
| `lasta_provo` | DATETIME | Dernier essai (plafond de dépense par jour) |
| `farita` | DATETIME | Correction enregistrée |

---

### `ia_helpoj` — Corrections préparées par l'IA pour un correcteur

Une ligne par demande (`api/IaHelpoAPI.php`, `sql/95`). InnoDB. Le correcteur doit avoir le réglage `IA_HELPO` dans `personoj_agordoj` (donné dans `administri.php`, absent par défaut). Le brouillon remplit le formulaire de `korektiLecionon.php` ; rien n'est écrit dans la leçon avant l'envoi par le correcteur.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT PK AUTO_INCREMENT | Identifiant |
| `korektanto_id` | INT NOT NULL | Correcteur qui a demandé l'aide |
| `persono_id`, `leciono_id` | INT NOT NULL | Élève et leçon |
| `stato` | VARCHAR(12) | `atendas` (en cours), `farita`, `malsukcesis` |
| `modelo` | VARCHAR(100) | Modèle OpenRouter |
| `kosto` | DECIMAL(10,6) | Coût en dollars, compté dans le plafond du jour |
| `sekundoj` | DECIMAL(6,1) | Durée de l'appel |
| `eraro` | TEXT | Erreur (le correcteur voit un message générique) |
| `korektado` | MEDIUMTEXT | Brouillon (JSON), effacé après un jour |
| `kreita` | DATETIME NOT NULL | Demande |

---

### `korektadaj_elektoj` — Mode de correction choisi par l'élève

Une ligne par élève et par cours (#627, `api/KorektadaElektoAPI.php`, `sql/63`) : le choix fait à la fin de la première leçon du cours, sur le site (`webui.inc.php`) ou dans l'application (`Resumo.korektado`), ou changé depuis le profil. InnoDB.

| Colonne | Type | Description |
|---|---|---|
| `persono_id` | INT NOT NULL | Élève (`personoj.id`) ; PK avec `kurso` |
| `kurso` | VARCHAR(10) NOT NULL | Code du cours |
| `elekto` | VARCHAR(10) NOT NULL | `sama` (même correcteur qu'à un autre cours), `volontulo` (correcteur bénévole), `konato` (correcteur que l'élève connaît), `sen` (sans correcteur, rien n'est envoyé), `ia` (correction automatique, #1130) |
| `teksto` | VARCHAR(255) | Pour `konato` : prénom, identifiant ou adresse e-mail tapé par l'élève |
| `atendas` | TINYINT(1) | 1 : correcteur connu pas encore retrouvé (liste « Correcteurs connus à retrouver » de `administri.php`, administrateurs prévenus par mail) ; remis à 0 quand un administrateur attribue un correcteur |
| `dato` | DATETIME NOT NULL | Dernier choix |

### `qcm_respondoj` — Réponses aux QCM des pages

Une ligne par clic sur une proposition d'un QCM de page (`api/QcmAPI.php`, `sql/88`), sur le site (`js/ikurso.js`) ou dans l'application (`Qcm.tsx`), avec ou sans compte. Statistiques anonymes (pas d'élève), lues par `statLauxQcm.php` (questions les plus difficiles). InnoDB.

| Colonne | Type | Description |
|---|---|---|
| `id` | INT AUTO_INCREMENT | PK |
| `lecionero_id` | INT NOT NULL | Section qui contient le QCM (`lecioneroj.id`, marqueur `##QCM:…##` ou `##QCM_BILDOJ:…##`) |
| `demando` | TINYINT UNSIGNED | Rang de la question dans le QCM, à partir de 1 |
| `spuro` | CHAR(32) | md5 de la question (texte, image, propositions, réponse attendue) au moment du clic : une question modifiée repart de zéro |
| `propono` | TINYINT UNSIGNED | Rang de la proposition choisie, à partir de 1 |
| `gxusta` | TINYINT(1) | 1 si c'est la bonne réponse (jugé par le serveur) |
| `provo` | TINYINT UNSIGNED | 1 pour le premier essai sur la question, 2 pour le deuxième… |
| `fonto` | CHAR(1) | `R` site, `A` application |
| `dato` | DATETIME | Date du clic |

---

## Relations principales

```
kursoj (1) ──< lecionoj (N)
lecionoj (1) ──< lecioneroj (N)
lecioneroj (1) ──< ekzercoj (N)
ekzercoj (1) ──< ekzerceroj (N)

personoj (1) ──< nuna_kurso (N)          -- inscription au cours
personoj (1) ──< personoj_lecionoj (N)   -- progression leçons
personoj (1) ──< personoj_lecioneroj (N) -- progression sections
personoj (1) ──< respondoj (N)           -- réponses exercices
personoj (1) ──< personoj_vortoj (N)     -- progression vocabulaire
personoj (1) ──< legitajxoj (N)          -- sessions de lecture
personoj (1) ──< legotajxoj (N)          -- liste de lecture

ekzerceroj (1) ──< respondoj (N)
vortoj (1) ──< personoj_vortoj (N)
tekstoj (1) ──< legitajxoj (N)
tekstoj (1) ──< legotajxoj (N)
```

---

## Notes techniques

- La plupart des tables utilisent `ENGINE=MyISAM` (pas de transactions ni de clés étrangères enforced).
- `legitajxoj` et `legotajxoj` utilisent `ENGINE=InnoDB` avec `utf8mb4`.
- Les mots de passe sont stockés en MD5 (`pasvorto_md5`) — format legacy.
- Les suppressions sont souvent logiques via un champ `forigita TINYINT(1)`.
- Les énumérations en espéranto : `J` = Jes (oui), `N` = Ne (non).
