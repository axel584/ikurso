<?php
// Politique de confidentialité du site et de l'application iKurso : adresse demandée par Google Play (#1090).
include "util.php";
$pagxtitolo = "Politique de confidentialité";
$korpo = "informoj";
include "pagxkapo.inc.php";
?>

	<div class="row">
		<article class="col s12 m10 l8 offset-m1 offset-l2">
			<h1>Politique de confidentialité</h1>
			<p>iKurso est le cours d’espéranto en ligne de l’association Espéranto-France, sur le site ikurso.esperanto-france.org et dans l’application iKurso pour téléphone. Cette page explique quelles données nous gardons, pourquoi, et comment les modifier ou les supprimer.</p>

			<h2>Responsable</h2>
			<p>Association Espéranto-France, 4 bis, rue de la Cerisaie, 75004 Paris. Contact&nbsp;: <a href="mailto:axel584@gmail.com">axel584@gmail.com</a>, ou le <a href="<?php echo $vojo;?>reago.php">formulaire de contact</a>.</p>

			<h2>Les données que nous gardons</h2>
			<ul class="browser-default">
				<li><strong>Votre compte</strong>&nbsp;: identifiant, adresse e-mail, mot de passe (jamais enregistré en clair), et, si vous les indiquez, vos nom, prénom, sexe, date de naissance, adresse postale, ville et pays. Pour certains comptes créés avant 2008, une position approximative de la ville (latitude et longitude) avait été enregistrée par une ancienne fonction du site&nbsp;; elle n’est plus collectée.</li>
				<li><strong>Connexion avec Google</strong>&nbsp;: si vous utilisez «&nbsp;Continuer avec Google&nbsp;», Google nous transmet votre adresse e-mail, vos nom et prénom et un identifiant propre à votre compte Google, qui sert à vous reconnaître aux connexions suivantes. Nous ne recevons ni votre mot de passe Google, ni vos contacts, ni aucune autre donnée de votre compte Google, et nous n’envoyons rien à Google sur votre travail dans le cours.</li>
				<li><strong>Votre travail</strong>&nbsp;: vos réponses aux exercices, leur correction, les leçons envoyées, les messages échangés avec votre correcteur, votre progression dans les cours et dans la révision du vocabulaire.</li>
				<li><strong>Vos appréciations des leçons</strong>&nbsp;: les notes et commentaires que vous laissez après l’envoi d’une leçon.</li>
				<li><strong>L’historique de votre compte</strong>&nbsp;: connexions et principales actions (inscription, envoi d’une leçon…), pour le suivi des cours et la sécurité.</li>
				<li><strong>Le mode invité</strong>&nbsp;: sans compte, l’application crée un accès anonyme qui garde vos réponses et votre progression. Il est supprimé automatiquement après six mois sans activité.</li>
			</ul>

			<h2>Pourquoi</h2>
			<ul class="browser-default">
				<li>Vous permettre de suivre les cours et de retrouver votre travail sur le site comme sur l’application.</li>
				<li>Faire corriger vos leçons par un correcteur bénévole&nbsp;: il voit votre identifiant, votre nom et votre prénom, votre adresse e-mail pour vous répondre, votre ville et votre âge si vous les avez indiqués, et vos réponses.</li>
				<li>Si vos leçons sont corrigées par intelligence artificielle (voir plus bas), faire corriger vos réponses par un modèle de langue.</li>
				<li>Vous envoyer les mails liés au cours (activation du compte, corrections, rappels). Vous pouvez arrêter les rappels et les autres envois depuis vos données personnelles ou par le lien présent dans chaque mail.</li>
				<li>Améliorer les cours, à partir de statistiques globales et de vos appréciations des leçons.</li>
			</ul>
			<p>Vos données ne sont ni vendues ni utilisées pour de la publicité. Elles ne sont communiquées à personne en dehors de l’association et de ses correcteurs bénévoles, à l’exception des réponses corrigées par intelligence artificielle (voir ci-dessous).</p>

			<h2>Où sont vos données</h2>
			<p>Sur un serveur qui appartient à l’association Espéranto-France, situé en France. Sur le site, la mesure d’audience utilise Matomo, installé sur le serveur de l’association&nbsp;: les visites ne sont transmises à aucune autre société. Le formulaire de contact utilise reCAPTCHA de Google contre les envois automatiques. Le bouton «&nbsp;Continuer avec Google&nbsp;» est affiché par Google&nbsp;: le script de Google n’est chargé qu’à l’ouverture des fenêtres de connexion ou d’inscription et sur la page d’inscription, jamais une fois connecté.</p>
			<p><strong>Correction par intelligence artificielle.</strong> Certaines leçons peuvent être corrigées par un modèle d’intelligence artificielle plutôt que par un correcteur bénévole&nbsp;; le mail de correction l’indique alors. Un correcteur bénévole peut aussi s’aider de l’IA pour préparer sa correction, qu’il relit avant de vous l’envoyer. Pour cela, le texte de la leçon et vos réponses sont envoyés à OpenRouter, une société américaine qui les transmet au fournisseur du modèle (Anthropic, ou une plateforme qui héberge ses modèles comme Google Cloud ou Microsoft Azure). Votre nom, votre identifiant et votre adresse e-mail ne sont pas envoyés&nbsp;; seul ce que vous avez écrit dans vos réponses l’est. Nous demandons des fournisseurs qui ne gardent pas ces données pour entraîner leurs modèles. La correction obtenue est ensuite enregistrée sur notre serveur, comme celle d’un correcteur.</p>
			<p>Dans l’application, vos jetons de connexion sont gardés dans le stockage sécurisé du téléphone. L’application n’utilise ni publicité, ni outil de mesure d’audience, ni localisation.</p>

			<h2>Combien de temps</h2>
			<p>Tant que votre compte existe. Les accès invités sont supprimés après six mois sans activité. Les comptes inactifs ne sont pas supprimés automatiquement&nbsp;: vous pouvez supprimer le vôtre à tout moment (voir ci-dessous).</p>

			<h2>Vos droits</h2>
			<ul class="browser-default">
				<li><strong>Consulter et modifier</strong> vos informations depuis la page <a href="<?php echo $vojo;?>personinformoj.php">Mes données personnelles</a>.</li>
				<li><strong>Exporter</strong> toutes vos données depuis cette même page.</li>
				<li><strong>Supprimer votre compte</strong> et toutes les données qui s’y rattachent&nbsp;: depuis la page <a href="<?php echo $vojo;?>forigiKonton.php">Supprimer mon compte</a> du site, ou dans l’application (Profil, puis «&nbsp;Supprimer mon compte&nbsp;»). La suppression est immédiate et définitive.</li>
			</ul>
			<p>Pour toute question, ou pour exercer vos droits d’accès, de rectification, d’effacement ou d’opposition, écrivez-nous à l’adresse ci-dessus. Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr).</p>

			<p class="noto">Dernière mise à jour&nbsp;: 23 décembre 2026.</p>
		</article>
	</div>
<?php include "pagxpiedo.inc.php";?>
