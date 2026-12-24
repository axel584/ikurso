-- Gerda malaperis (GR), leçon 26 « Ekzameno A2 », section « Aŭda komprenado » (lecionero 466),
-- deuxième exercice « Vi ricevas mesaĝon sur via respondilo » (ekzerco 297, audio A2-Final-2.mp3) :
-- question 7 (ekzercero 2282) : « Delapunto » → « Delaponto », comme dans les questions 6, 8, 9 et 10.
-- Signalé par un élève le 18/10/2026. La bonne réponse (« en la hospitalo ») ne change pas.
-- La table ekzerceroj est en MyISAM : sauvegarder d'abord
--   mysqldump -u <login> -p <base> ekzerceroj --where="id = 2282" > ~/avant-delaponto.sql
-- Le script peut être rejoué sans risque.
SET NAMES utf8mb4;

UPDATE ekzerceroj SET demando = REPLACE(demando, 'Delapunto', 'Delaponto')
 WHERE id = 2282 AND ekzerco_id = 297 AND numero = 7 AND demando LIKE '%Delapunto%';

SELECT id, numero, demando FROM ekzerceroj WHERE ekzerco_id = 297 ORDER BY numero;
