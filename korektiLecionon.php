<?php
include "util.php";
$pagxtitolo="Détails leçon";
$korpo="informoj korektiLecionon";
$persono_id=isset($_SESSION["persono_id"])?$_SESSION["persono_id"]:"";
if ($persono_id=="") {header("Location:index.php?erarkodo=8"); exit;}
$persono = apartigiPersonon($persono_id);
if (!$persono || ($persono["rajtoj"]!='A' && $persono["rajtoj"]!='K')) {header("Location:index.php?erarkodo=4"); exit;}
$kurso=isset($_GET["kurso"])?$_GET["kurso"]:"";
$leciono=isset($_GET["numleciono"])?$_GET["numleciono"]:"";
$studanto_id=isset($_GET["studanto"])?$_GET["studanto"]:"";
// si le numéro de leçon n'a pas été transmis dans l'URL, on n'affiche pas d'erreur :
// on se contente d'afficher le menu permettant de choisir une leçon
$aucuneLeciono = ($leciono==="");
if ($studanto_id==""){header("Location:miajlernantoj.php?erarkodo=23"); exit;}
$studanto_id=(int)$studanto_id;
$studanto = apartigiPersonon($studanto_id);
include "pagxkapo.inc.php";

// on recupere les informations sur la leçon (intro et conclusion)
$komentario = $enkonduko = $konkludo = $leciono_id = null;
if (!$aucuneLeciono) {
	$query = "SELECT personoj_lecionoj.leciono_id,komentario,enkonduko,konkludo FROM personoj_lecionoj join lecionoj on lecionoj.id=personoj_lecionoj.leciono_id where persono_id=:studanto_id and numero=:leciono and kurso=:kurso";
	$requete = $bdd->prepare($query);
	$requete->execute(array('studanto_id'=>$studanto_id,'leciono'=>$leciono,'kurso'=>$kurso));
	$row = $requete->fetch();
	// pas de ligne si l'étudiant n'a pas encore envoyé cette leçon
	if ($row) {
		$komentario = $row["komentario"];
		$enkonduko = $row["enkonduko"];
		$konkludo = $row["konkludo"];
		$leciono_id = $row["leciono_id"];
	}
}
?>

<div class="row">
	<article class="col s12 m9 l6 offset-m1 offset-l1">
		<h2>Détails de la leçon de <?=$studanto["enirnomo"]?>
<?php 
	if ($studanto["personnomo"]!="") {
		echo "&nbsp;(".$studanto["personnomo"]." ".$studanto["familinomo"].")";
	}
?>
		</h2>
<?php if ($aucuneLeciono) { ?>
		<p>Choisissez une leçon dans le menu ci-contre.</p>
<?php } else {
	// ce que l'élève n'a pas fait dans cette leçon (#1022)
	require_once "api/ProgresoAPI.php";
	$progresoAPI = new ProgresoAPI($bdd);
	$nefinitajSekcioj = $progresoAPI->nefinitajSekcioj($studanto_id, $kurso, (int)$leciono);
	$mankantajRespondoj = $progresoAPI->mankantajRespondoj($studanto_id, $kurso, (int)$leciono);
	if (count($nefinitajSekcioj)>0 || count($mankantajRespondoj)>0) {
		echo "<div class='card red lighten-4 mankantaj'><div class='card-content'>";
		echo "<span class='card-title'><i class='material-icons'>warning</i> L'élève n'a pas tout fait dans cette leçon</span>";
		if (count($nefinitajSekcioj)>0) {
			echo "<p>Sections non terminées&nbsp;:</p><ul class='browser-default'>";
			foreach ($nefinitajSekcioj as $sekcio) {
				echo "<li>".(int)$sekcio["ordo"].". ".htmlspecialchars($sekcio["titolo"])."</li>";
			}
			echo "</ul>";
		}
		if (count($mankantajRespondoj)>0) {
			echo "<p>Questions sans réponse&nbsp;:</p><ul class='browser-default'>";
			foreach ($mankantajRespondoj as $ekzerco_id => $ekzerco) {
				$komando = rtrim(trim(strip_tags($ekzerco["komando"])), " .");
				if (mb_strlen($komando)>80) { $komando = mb_substr($komando, 0, 80)."…"; }
				$numeroj = $ekzerco["numeroj"];
				echo "<li><a href='#ekzerco".$ekzerco_id."'>".htmlspecialchars($komando)."</a> (section ".$ekzerco["ordo"].")&nbsp;: ";
				echo (count($numeroj)>1 ? "questions " : "question ").implode(", ", $numeroj)."</li>";
			}
			echo "</ul>";
		}
		echo "</div></div>";
	}
	// brouillon préparé par l'IA, pour les correcteurs à qui un administrateur a donné ce droit
	require_once "api/IaHelpoAPI.php";
	if ($leciono_id && (new IaHelpoAPI($bdd, IaKorektadoAPI::elAgordoj($bdd)))->rajtas($persono, $studanto_id, (int)$leciono_id)) {
?>
		<div id="ia_helpo" class="card-panel">
			<button type="button" id="iaHelpo_button" class="waves-effect waves-light btn light-blue darken-1" data-leciono_id="<?=(int)$leciono_id?>" data-studanto="<?=$studanto_id?>">Préparer la correction avec l'IA</button>
			<p id="ia_helpo_mesagxo" role="status">L'IA remplit les commentaires et la conclusion. Rien n'est envoyé à l'élève avant que vous ayez relu et envoyé la correction.</p>
		</div>
<?php } ?>
		<p class="parto"><strong>Introduction</strong></p>

		<ul class="collapsible expandable">
			<li>
		    	<div class="collapsible-header"><i class="material-icons blue-text text-darken-2">edit</i>Rédiger une introduction</div>
				<div class="collapsible-body"><span>
					<textarea name="enkonduko" class="trumbowyg"><?=$enkonduko?></textarea>
				</span></div>
			</li>
		</ul>
<?php



$query = "select ekzercoj.id,ekzercoj.komando from ekzercoj join lecioneroj on lecioneroj.id=ekzercoj.lecionero_id join lecionoj on lecionoj.id=lecioneroj.leciono_id where kurso=? and numero=? order by lecioneroj.ordo,ekzercoj.id";
$result = $bdd->prepare($query);
$result->execute(array($kurso,$leciono));
while ($row=$result->fetch()) {
	echo "<p class=\"parto\" id=\"ekzerco".$row["id"]."\">";
	echo "<strong>EXERCICE : </strong>".$row["komando"];
	echo "</p>";
	$ekzerco_id = $row["id"];
	// questions supprimées (exercice remanié) : leurs réponses ne s'affichent que si l'élève n'a pas répondu à la
	// nouvelle version de l'exercice ; sinon les deux versions se mélangeraient, numéro par numéro
	$query2 = "select respondoj.id as respondo_id,ekzerceroj.numero,ekzerceroj.demando,ekzerceroj.respondo as bona_respondo,ekzerceroj.normaligita as normaligita_bona_respondo,respondoj.respondo,respondoj.normaligita as normaligita_lernanta_respondo,respondoj.gxusta,respondoj.korekto,ekzerceroj.poentoj,respondoj.poentoj as lernanta_poentoj from ekzerceroj left join respondoj on ekzerceroj.id=respondoj.ekzercero_id and respondoj.persono_id=? where ekzerceroj.ekzerco_id=? and (ekzerceroj.forigita=0 or (respondoj.id is not null and not exists (select 1 from ekzerceroj e2 join respondoj r2 on r2.ekzercero_id=e2.id and r2.persono_id=? where e2.ekzerco_id=ekzerceroj.ekzerco_id and e2.forigita=0 and trim(r2.respondo)<>''))) order by ekzerceroj.numero";
	$result2 = $bdd->prepare($query2);
	$result2->execute(array($studanto_id,$ekzerco_id,$studanto_id));
	while ($row2=$result2->fetch()) {
		// question sans réponse : affichée à sa place, sans rien à corriger (#1022)
		if ($row2["respondo_id"]===null || trim((string)$row2["respondo"])==="") {
			echo "<p class=\"demando\">".$row2["numero"].". ".$row2["demando"]."</p>";
			echo "<p class=\"respondo mankanta\">pas de réponse</p>\n";
			echo "<hr/>";
			continue;
		}
		$gxusta = $row2["gxusta"]==1;
		if (!$gxusta) {
			$lernantaRespondo = $row2["normaligita_lernanta_respondo"];
			$bonaRespondo = $row2["normaligita_bona_respondo"];
			$gxusta = kontroliRespondon($lernantaRespondo,$bonaRespondo);
			// TODO : 
			// Quand on coche la case verte, mettre automatiquement le bon nombre de points
		}
		echo "<p class=\"demando\">".$row2["numero"].". ".$row2["demando"]; // on termine la balise <p> dans la partie gxusta et dans le else
		if ($gxusta) {
			
			if ($row2["poentoj"]) {
				echo "<span class='badge'>".$row2["poentoj"]."/".$row2["poentoj"]."</span></p>";
				// pour les bonnes réponses, on stocke dans des champs cachés les points et la case verte cochée
				echo "<input type='hidden' name='noto".$row2["respondo_id"]."' value='".$row2["poentoj"]."'/>";
				echo "<input type='hidden' name='bonaRespondo".$row2["respondo_id"]."' value='on'/>";
			}
			echo "<p class=\"respondo\"><span class=\"lernanta-respondo bona\">".$row2["respondo"]."</span>";
			echo "</p>\n";	
		} else {
			if ($row2["poentoj"]) {
				echo "<span class='badge'>";
				if ($row2["lernanta_poentoj"]) {
					echo $row2["lernanta_poentoj"];
				}
				echo "/".$row2["poentoj"]."</span></p>";
			}
			echo "<ul class=\"collapsible expandable\"><li>\n";
			echo "<div class=\"collapsible-header\"><i class=\"material-icons blue-text text-darken-2\">edit</i>";
			echo "<span class=\"lernanta-respondo\">".nl2br($row2["respondo"])."</span>";
			
			echo "</div>\n";
			echo "<div class=\"collapsible-body\"><span>";
    		if ($row2["poentoj"]) {
    			// cet question doit être corrigé avec une notation
    			if ($row2["lernanta_poentoj"]) {
					echo "<p><select id='noto".$row2["respondo_id"]."' name='noto".$row2["respondo_id"]."'><option value='' disabled>Notu la respondon</option>";
    			} else {
    				echo "<p><select id='noto".$row2["respondo_id"]."' name='noto".$row2["respondo_id"]."'><option value='' disabled selected>Notu la respondon</option>";
    			}
    			for ($i=0;$i<=intval($row2["poentoj"]);$i++) {
    				echo "<option value='".$i."' ";
    				if ($row2["lernanta_poentoj"] && $row2["lernanta_poentoj"]==$i) {
    					echo "selected";
    				}
    				echo ">".$i."</option>";
    			}
    			echo "</select></p>";
    		}
			echo "<p><label><input type=\"checkbox\" class=\"filled-in\" name='bonaRespondo".$row2["respondo_id"]."' />";
      		echo "<span>bonne réponse (cochez cette case si la phrase vous semble bonne pour enrichir le corrigé type)</span></label></p>";
			echo "<p>(corrigé type : ".$row2["bona_respondo"].")</p>";
			echo "<textarea name='korekto".$row2["respondo_id"]."' class='trumbowyg'>".$row2["korekto"]."</textarea>\n";
			echo "</span></div>\n";
			echo "</li></ul>\n";
		}
		echo "<hr/>";
}
	
}

// on affiche le commentaire de l'élève qui est stocké en base

echo "<p class=\"parto\"><strong>Commentaire de l'élève</strong></p>";
echo $komentario;



?>
<p class="parto"><strong>Conclusion</strong></p>

<ul class="collapsible expandable">
	<li>
    	<div class="collapsible-header"><i class="material-icons blue-text text-darken-2">edit</i> Rédiger une conclusion</div>
		<div class="collapsible-body"><span>
			<textarea name="konkludo" class="trumbowyg"><?=$konkludo?></textarea>
		</span></div>
	</li>
</ul>

	<section id="leciono-fino">
			<div id="marko" class="right-align">
				<p>
				<label>
					<input type="checkbox" id="pas_envoi_email" name="pas_envoi_email" class="filled-in" />
					<span>Ne pas prévenir l'élève par mail</span>
				</label>
				<br />
				<a id="registriKorektadon_button" class="waves-effect waves-light btn tooltipped light-blue darken-1 " data-kurso="<?=$kurso?>" data-leciono_id="<?=$leciono_id?>" data-leciono="<?=$leciono?>" data-studanto="<?=$studanto_id?>" data-position="top" data-delay="50" data-tooltip="Sauvegarder cette correction">Envoyer cette correction à l'élève</a>
    		</p>
			</div>

		</section>
<?php } ?>
	</article>

		
		<aside class="col s12 m10 l3 offset-m1 push-l1">


			<ul class="collapsible" data-collapsible="expandable">

			<li class="active">
				<div class="collapsible-header"><i class="material-icons">toc</i>Leçons de l'élève</div>

<?php

$query = "SELECT numero,kurso,titolo  FROM `personoj_lecionoj` join lecionoj on lecionoj.id=personoj_lecionoj.leciono_id WHERE `persono_id` = ? order by kurso,numero";
$result = $bdd->prepare($query);
$result->execute(array($studanto_id));
while ($row=$result->fetch()) {
	echo "<div class='collapsible-header'><a href='vidiLecionon.php?kurso=".$row["kurso"]."&numleciono=".$row["numero"]."&studanto=".$studanto_id."'>".$row["titolo"]."</a></div>\n";
}
?>
				
			</li>
		</ul>	


		</aside>

	</div>
	
<?php include "pagxpiedo.inc.php";?>