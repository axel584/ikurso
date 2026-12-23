-- Aide de l'IA pour les correcteurs : brouillon de correction préparé par l'IA, relu et envoyé par le correcteur.
-- Le droit est le réglage IA_HELPO de personoj_agordoj (api/AgordojAPI.php), donné par un administrateur dans la fiche
-- du correcteur : pas de ligne = pas d'aide, il n'y a donc rien à ajouter ici pour les comptes existants.
-- Une ligne par demande ; stato : atendas (en cours), farita, malsukcesis. korektado : le brouillon (JSON), effacé après
-- un jour. kosto en dollars, compté dans le plafond de dépense du jour. Peut être rejoué sans risque.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `ia_helpoj` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `korektanto_id` int(11) NOT NULL,
  `persono_id` int(11) NOT NULL,
  `leciono_id` int(11) NOT NULL,
  `stato` varchar(12) NOT NULL DEFAULT 'atendas',
  `modelo` varchar(100) DEFAULT NULL,
  `kosto` decimal(10,6) NOT NULL DEFAULT 0,
  `sekundoj` decimal(6,1) DEFAULT NULL,
  `eraro` text,
  `korektado` mediumtext,
  `kreita` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `korektanto_leciono` (`korektanto_id`, `persono_id`, `leciono_id`),
  KEY `kreita` (`kreita`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
