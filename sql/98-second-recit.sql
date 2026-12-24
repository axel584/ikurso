-- Cours élémentaire (CG), section « Premier récit et vocabulaire » (lecionero 56) :
-- « nous vous présenterons en second récit » → « un second récit ». Signalé par un correcteur le 02/12/2026.
-- Sauvegarder d'abord
--   mysqldump -u <login> -p <base> lecioneroj --where="id = 56" > ~/avant-second-recit.sql
-- Le script peut être rejoué sans risque.
SET NAMES utf8mb4;

UPDATE lecioneroj SET enhavo = REPLACE(enhavo, 'présenterons en second récit', 'présenterons un second récit')
 WHERE id = 56 AND enhavo LIKE '%présenterons en second récit%';

SELECT id, titolo, LEFT(enhavo, 260) AS komenco FROM lecioneroj WHERE id = 56;
