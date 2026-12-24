-- Cours élémentaire (CG), leçon 4, exercice « Répondez aux questions » (ekzerco 19), question
-- « Ĉu lia edzino estas la patrino de via amiko? » (ekzercero 100, « phrase 30 », kodo ekz04_30) :
-- les réponses acceptées parlaient encore de « mia amikino » et « ŝia patrino » ; la bonne réponse
-- « Jes, lia edzino estas la patrino de mia amiko » restait en bleu. Signalé par un correcteur le 12/07/2026.
-- La table ekzerceroj est en MyISAM : sauvegarder d'abord
--   mysqldump -u <login> -p <base> ekzerceroj --where="id = 100" > ~/avant-lec04-phrase-30.sql
-- Le script peut être rejoué sans risque. Les réponses déjà envoyées par les élèves ne sont pas modifiées.
SET NAMES utf8mb4;

UPDATE ekzerceroj SET normaligita = CONCAT_WS('|',
    'jes lia edzino estas la patrino de mia amiko',
    'jes lia edzino estas la patrino de nia amiko',
    'jes sxi estas la patrino de mia amiko',
    'jes sxi estas la patrino de nia amiko',
    'jes lia edzino estas lia patrino',
    'jes sxi estas lia patrino',
    'ne lia edzino ne estas la patrino de mia amiko',
    'ne lia edzino ne estas la patrino de nia amiko',
    'ne sxi ne estas la patrino de mia amiko',
    'ne sxi ne estas la patrino de nia amiko',
    'ne lia edzino ne estas lia patrino',
    'ne sxi ne estas lia patrino')
 WHERE id = 100 AND ekzerco_id = 19 AND demando LIKE '%via amiko?%' AND normaligita LIKE '%amikino%';

SELECT id, demando, respondo, normaligita FROM ekzerceroj WHERE id = 100;
