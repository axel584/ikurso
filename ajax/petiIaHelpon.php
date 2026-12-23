<?php
// Aide de l'IA pour les correcteurs (IaHelpoAPI) : POST prépare un brouillon de correction, GET donne l'état de la
// dernière demande (si la réponse au POST s'est perdue : le modèle peut répondre après le délai d'un serveur intermédiaire).
include "../util.php";
require_once __DIR__ . "/../api/IaHelpoAPI.php";
header("Content-Type: application/json; charset=utf-8");
$persono_id = isset($_SESSION["persono_id"]) ? (int)$_SESSION["persono_id"] : 0;
$korektanto = $persono_id ? apartigiPersonon($persono_id) : null;
if (!$korektanto) {
	http_response_code(401);
	echo json_encode(array("stato" => "malsukcesis", "mesagxo" => "Votre session a expiré : reconnectez-vous."));
	exit;
}
$datumoj = $_SERVER["REQUEST_METHOD"] === "POST" ? $_POST : $_GET;
$studanto_id = isset($datumoj["studanto_id"]) ? (int)$datumoj["studanto_id"] : 0;
$leciono_id = isset($datumoj["leciono_id"]) ? (int)$datumoj["leciono_id"] : 0;
$helpo = new IaHelpoAPI($bdd, IaKorektadoAPI::elAgordoj($bdd));
if (!$helpo->rajtas($korektanto, $studanto_id, $leciono_id)) {
	http_response_code(403);
	echo json_encode(array("stato" => "malsukcesis", "mesagxo" => "Vous n'avez pas accès à l'aide de l'IA pour cette leçon."));
	exit;
}
session_write_close(); // l'appel au modèle est long : ne pas bloquer les autres pages du correcteur
if ($_SERVER["REQUEST_METHOD"] === "POST") {
	ignore_user_abort(true);
	set_time_limit(330);
	echo json_encode($helpo->helpi($persono_id, $studanto_id, $leciono_id));
} else {
	echo json_encode($helpo->stato($persono_id, $studanto_id, $leciono_id));
}
