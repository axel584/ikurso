<?php
session_start();
include "db.inc.php";
include "webui.inc.php";
malfermiDatumbazon();
$persono_id=isset($_SESSION["persono_id"])?$_SESSION["persono_id"]:"";
if (!$persono_id) {header("Location:index.php?erarkodo=8"); exit;}
$persono = apartigiPersonon($persono_id);
$celpersono_id=isset($_POST["celpersono_id"])?$_POST["celpersono_id"]:"";
if ($celpersono_id!="") { $celpersono = apartigiPersonon($celpersono_id);}
if ($persono["rajtoj"]!='A'){header("Location:index.php?erarkodo=4"); exit;}
$sekso=isset($_POST["sekso"])?$_POST["sekso"]:"";
$celenirnomo=$_POST["celenirnomo"];
$familinomo=$_POST["familinomo"];
$personnomo=$_POST["personnomo"];
$adreso1=$_POST["adreso1"];
$adreso2=$_POST["adreso2"];
$posxtkodo=$_POST["posxtkodo"];
$urbo=$_POST["urbo"];
$lando=isset($_POST["lando"])?$_POST["lando"]:"";
$retadreso=$_POST["retadreso"];
$naskigxdato_jaro=$_POST["naskigxdato_jaro"];
$naskigxdato_monato=$_POST["naskigxdato_monato"];
$naskigxdato_tago=$_POST["naskigxdato_tago"];
$rajtoj=$_POST["rajtoj"];
$kialo=$_POST["kialo"];
$noto=isset($_POST["noto"])?$_POST["noto"]:"";
$kurso=$_POST["kurso"];

header("Expires: Mon, 26 Jul 1997 05:00:00 GMT");
header("Last-Modified: ".gmdate("D,d M Y H:i:s")." GMT");
header("Cache-Control: no-store,no-cache, must-revalidate"); // HTTP/1.1
header("Pragma: no-cache"); // HTTP/1.0

if ($celpersono["sekso"]!=$sekso) { 
   // update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set sekso=? where id=?");
   $stmt->execute([$sekso, $celpersono_id]);
}

if ($celpersono["enirnomo"]!=$celenirnomo) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set enirnomo=? where id=?");
   $stmt->execute([$celenirnomo, $celpersono_id]);
}

if ($celpersono["familinomo"]!=$familinomo) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set familinomo=? where id=?");
   $stmt->execute([$familinomo, $celpersono_id]);
}

if ($celpersono["personnomo"]!=$personnomo) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set personnomo=? where id=?");
   $stmt->execute([$personnomo, $celpersono_id]);
}

if ($celpersono["adreso1"]!=$adreso1) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set adreso1=? where id=?");
   $stmt->execute([$adreso1, $celpersono_id]);
}
if ($celpersono["adreso2"]!=$adreso2) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set adreso2=? where id=?");
   $stmt->execute([$adreso2, $celpersono_id]);
}

if ($celpersono["posxtkodo"]!=$posxtkodo) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set posxtkodo=? where id=?");
   $stmt->execute([$posxtkodo, $celpersono_id]);
}

if ($celpersono["urbo"]!=$urbo) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set urbo=? where id=?");
   $stmt->execute([$urbo, $celpersono_id]);
}

if ($celpersono["lando"]!=$lando && $lando!="-- pays --") { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set lando=? where id=?");
   $stmt->execute([$lando, $celpersono_id]);
}

if ($celpersono["retadreso"]!=$retadreso) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set retadreso=? where id=?");
   $stmt->execute([$retadreso, $celpersono_id]);
}

if ($celpersono_id!="" && isset($_POST["celenirnomo"])) {
   // préférences d'envoi des mails (#920), par exemple pour un élève qui répond au mail au lieu de cliquer sur le lien
   require_once "api/AgordojAPI.php";
   $agordojAPI = new AgordojAPI($bdd);
   foreach (array("RAPPEL" => "rappel", "SAVIEZVOUS" => "saviezvous") as $agordo => $kampo) {
      $rajto = isset($_POST[$kampo]);
      if ($agordojAPI->sxangxi((int)$celpersono_id, $agordo, $rajto)) {
         protokolo($celpersono_id, "MALABONO", $celpersono["enirnomo"].($rajto ? " reçoit de nouveau " : " ne reçoit plus ").$agordo." (administrateur ".$persono["enirnomo"].")");
      }
   }
   // aide de l'IA pour corriger (IaHelpoAPI) : seulement pour un correcteur ou un administrateur
   $iaHelpo = isset($_POST["ia_helpo"]) && in_array($rajtoj, array("K", "A"), true);
   if ($agordojAPI->sxangxi((int)$celpersono_id, AgordojAPI::IA_HELPO, $iaHelpo)) {
      protokolo($celpersono_id, "AIDE IA", $celpersono["enirnomo"].($iaHelpo ? " reçoit" : " perd")." l'aide de l'IA pour corriger (administrateur ".$persono["enirnomo"].")");
   }
}

if ($celpersono["naskigxdato"]!=$naskigxdato_jaro."-".$naskigxdato_monato."-".$naskigxdato_tago) { 
	if ($naskigxdato_tago!="" && $naskigxdato_monato!="" && $naskigxdato_jaro!="") {
      $stmt = $bdd->prepare("update personoj set naskigxdato=? where id=?");
      $stmt->execute([$naskigxdato_jaro.'-'.$naskigxdato_monato.'-'.$naskigxdato_tago, $celpersono_id]);
   }
}

if ($celpersono["rajtoj"]!=$rajtoj) { 
   // update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set rajtoj=? where id=?");
   $stmt->execute([$rajtoj, $celpersono_id]);
   // se ni korektantigas iun kaj li ne sxangxis kiom da lernantoj li volas : auxtomatike, li havos 3 lernantojn.
   if (($rajtoj=='K') && ($celpersono["maksimumo"]==$maksimumo)) { 
	   // update en la normala datumbazo
	   $stmt = $bdd->prepare("update personoj set maksimumo=? where id=?");
	   $stmt->execute(['3', $celpersono_id]);
   }  
}

if ($celpersono["kialo"]!=$kialo) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set kialo=? where id=?");
   $stmt->execute([$kialo, $celpersono_id]);
}

if ($celpersono["kurso"]!=$kurso) { 
	// update en la normala datumbazo
   $stmt = $bdd->prepare("update personoj set kurso=? where id=?");
   $stmt->execute([$kurso, $celpersono_id]);
}

header("Location:administri.php?celpersono_id=$celpersono_id&validi=jes"); exit;
?>                        
