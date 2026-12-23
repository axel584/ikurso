<?php
include "util.php";
$pagxtitolo="Détails leçon";
$korpo="informoj";
$persono_id=isset($_SESSION["persono_id"])?$_SESSION["persono_id"]:"";
if ($persono_id=="") {header("Location:index.php?erarkodo=8"); exit;}
$persono = apartigiPersonon($persono_id);
$kurso=isset($_GET["kurso"])?$_GET["kurso"]:"";
$leciono=isset($_GET["numleciono"])?$_GET["numleciono"]:"";
$studanto_id=isset($_GET["studanto"])?$_GET["studanto"]:"";
// si le numéro de leçon n'a pas été transmis dans l'URL, on n'affiche pas d'erreur :
// on se contente d'afficher le menu permettant de choisir une leçon
$aucuneLeciono = ($leciono==="");
// si la personne qui regarde la page n'est ni correcteur, ni administrateur, on affiche les infos sur ses leçons
if ($rajto!='A' && $rajto!='I'&& $rajto!='K'){
	$studanto_id=$persono_id;
}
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

// chemin pour accéder aux leçons à partir des sommaires (en haut et celui à droite)
// (tous les cours, dont Paŝoj, qui n'était pas prévu ici : liens cassés et avertissement PHP, #1084)
$chemin = getPrefixeCours($kurso) ?? '';

if ($rajto=='S') { getListoLecionoj($kurso,$leciono,$chemin); }

?>

	<div class="row">
		<article class="col s12 m9 l6 offset-m1 offset-l1">
<?php
if ($aucuneLeciono) {
	echo "<h1>Leçon de ".$studanto["enirnomo"]."</h1>";
	echo "<p>Choisissez une leçon dans le menu ci-contre.</p>";
} else {
if ($rajto=='S') { echo "<h1>Correction de la leçon</h1>"; }
else { echo "<h1>Leçon de ".$studanto["enirnomo"]."</h1>"; }
// le correcteur peut passer à la correction dès le haut de la page, sans descendre jusqu'au bouton du bas (#944)
if ($rajto=='A' || $rajto=='I'|| $rajto=='K'){
	echo "<p class='right-align'><a class='waves-effect waves-light btn light-blue darken-1' href='korektiLecionon.php?numleciono=".urlencode($leciono)."&kurso=".urlencode($kurso)."&studanto=".$studanto_id."'>Corriger cette leçon en ligne</a></p>\n";
}
if ($enkonduko) {
	echo "<div class='card green lighten-4 card-content'>";
	echo $enkonduko;
	echo "</div>";
}

$query = "select ekzercoj.id,ekzercoj.komando from ekzercoj join lecioneroj on lecioneroj.id=ekzercoj.lecionero_id join lecionoj on lecionoj.id=lecioneroj.leciono_id where kurso=? and numero=? order by lecioneroj.ordo,ekzercoj.id";
$result = $bdd->prepare($query);
$result->execute(array($kurso,$leciono));
while ($row=$result->fetch()) {
	echo "<p class=\"parto\">";
	echo "<strong>EXERCICE : </strong>".$row["komando"];
	echo "</p>";
	$ekzerco_id = $row["id"];
	// réponses aux questions supprimées seulement si l'élève n'a pas fait la nouvelle version de l'exercice
	$query2 = "select ekzerceroj.numero,ekzerceroj.demando,ekzerceroj.poentoj,respondoj.respondo,respondoj.gxusta,respondoj.korekto,respondoj.poentoj as lernanta_poentoj from ekzerceroj left join respondoj on ekzerceroj.id=respondoj.ekzercero_id where persono_id=? and ekzerceroj.ekzerco_id=? and (ekzerceroj.forigita=0 or not exists (select 1 from ekzerceroj e2 join respondoj r2 on r2.ekzercero_id=e2.id and r2.persono_id=? where e2.ekzerco_id=ekzerceroj.ekzerco_id and e2.forigita=0 and trim(r2.respondo)<>'')) order by ekzerceroj.numero";
	$result2 = $bdd->prepare($query2);
	$result2->execute(array($studanto_id,$ekzerco_id,$studanto_id));
	while ($row2=$result2->fetch()) {
		echo "<p>".$row2["numero"].". ".$row2["demando"];
		// on affiche les points s'il y en a
		if ($row2["poentoj"]) {
				echo "<span class='badge'>";
				echo $row2["lernanta_poentoj"];
				echo "/".$row2["poentoj"]."</span>";
			}
		echo "<br/>\n";
		if ($row2["gxusta"]==1) {
			echo "<span class=\"lernanta-respondo bona\">".nl2br($row2["respondo"])."</span></p>\n";
			if ($row2['korekto']) { echo "<div class='card green lighten-4 card-content'>".$row2['korekto']."</div>";}			
		} else {
			echo "<span class=\"lernanta-respondo\">".nl2br($row2["respondo"])."</span></p>\n";
			if ($row2['korekto']) { echo "<div class='card green lighten-4 card-content'>".$row2['korekto']."</div>";}
		}
}
	
}

// on affiche le commentaire de l'élève qui est stocké en base (titre seulement s'il y en a un : sinon le mot de fin
// du correcteur, juste en dessous, passait pour le commentaire de l'élève)
if (trim(strip_tags((string)$komentario)) !== "") {
	echo "<h3>Commentaire de l'élève</h3>";
	echo $komentario;
}


if ($konkludo) {
	echo "<h3>Mot de fin du correcteur</h3>";
	echo "<div class='card green lighten-4 card-content'>";
	echo $konkludo;
	echo "</div>";
}

// on ajoute un bouton pour renvoyer la leçon

if ($rajto=='A' || $rajto=='I'|| $rajto=='K'){
?>

	<section id="leciono-fino">
			<div id="marko" class="right-align">

				<p>
				<a id="korektiLecionon_button" class="waves-effect waves-light btn tooltipped light-blue darken-1" href="korektiLecionon.php?numleciono=<?=$leciono?>&kurso=<?=$kurso?>&studanto=<?=$studanto_id?>" data-kurso="<?=$kurso?>" data-leciono="<?=$leciono?>" data-studanto="<?=$studanto_id?>" data-position="top" data-delay="50" data-tooltip="Corriger cette leçon en ligne">Corriger cette leçon en ligne</a>
				</p>
				<p>
				<a id="resendiLecionon_button" class="waves-effect waves-light btn tooltipped light-blue darken-1 " data-kurso="<?=$kurso?>" data-leciono="<?=$leciono?>" data-studanto="<?=$studanto_id?>" data-position="top" data-delay="50" data-tooltip="Renvoyer cette leçon par mail">Renvoyer cette leçon par mail</a>
			</p>
			<p>
      			<label>
      				<input type="checkbox" class="filled-in" id="expediteur_ikurso" name="expediteur_ikurso" />
	  				<span>Avec ikurso@esperanto-france.org comme expéditeur</span>
	  			</label>
    			</p>
			</div>

		</section>
<?php
}
}
?>

	</article>

		
		<aside class="col s12 m10 l3 offset-m1 push-l1">
<?php
if ($rajto=='A' || $rajto=='I'|| $rajto=='K'){
?>	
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
<?php 
} else {
	echo '<ul class="collapsible" data-collapsible="expandable">';
	getEnhavtabelo($kurso,$leciono,$chemin); 
	echo '</ul>';
}
?>
		</aside>

	</div>
	
<?php include "pagxpiedo.inc.php";?>