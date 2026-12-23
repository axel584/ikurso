// mesure d'audience Matomo : un événement (pas de Matomo en développement, _paq n'existe pas)
// « Continuer avec Google » (#119) : Google Identity Services appelle cette fonction avec le jeton d'identité ;
// le serveur le vérifie, connecte (ou inscrit) la personne et indique la page suivante.
function ikursoGoogle(respondo) {
  fetch($cheminAbsolu + 'api.php?path=auth/google', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({credential: respondo.credential})
  }).then(function (r) {
    return r.json().then(function (d) { return {ok: r.ok, d: d}; });
  }).then(function (rezulto) {
    if (!rezulto.ok) {
      M.toast({html: $("<span>").text(rezulto.d.error || 'Connexion avec Google impossible').html(), displayLength: 7000});
      return;
    }
    spuri('Compte', rezulto.d.nova ? 'Inscription' : 'Connexion', 'Google');
    window.location = $cheminAbsolu + rezulto.d.redirect_url;
  }).catch(function () {
    M.toast({html: 'Connexion avec Google impossible, merci de réessayer', displayLength: 7000});
  });
}

// Le script de Google n'est chargé qu'à l'ouverture des fenêtres de connexion ou d'inscription (ou sur la page
// d'inscription) : Google ne voit pas les autres pages visitées.
function sxargiGoogle() {
  if (window.ikursoGoogleSxargita || !document.getElementById('g_id_onload')) {
    return;
  }
  window.ikursoGoogleSxargita = true;
  var skripto = document.createElement('script');
  skripto.src = 'https://accounts.google.com/gsi/client';
  skripto.async = true;
  document.head.appendChild(skripto);
}
$(document).on('click', 'a[href="#konektigxi"], a[href="#aligxi"], [data-target="konektigxi"], [data-target="aligxi"]', sxargiGoogle);
$(function () {
  if ($('main .g_id_signin').length) {
    sxargiGoogle();
  }
});

function spuri(kategorio, ago, nomo) {
  if (window._paq) {
    window._paq.push(['trackEvent', kategorio, ago, nomo]);
  }
}

  $(document).ready(function(){
    // un événement par clic sur les boutons marqués data-spuro (page d'accueil)
    $('[data-spuro]').on('click', function() {
      spuri('Accueil', 'Clic', $(this).data('spuro'));
    });

    // encadré des visiteurs arrivés au milieu d'un cours (#1101) : vers quel lien ils repartent, depuis quelle page
    $('[data-vizitanto]').on('click', function() {
      spuri('Nouveau visiteur', $(this).data('vizitanto'), window.location.pathname + window.location.search);
    });

    // première réponse ou premier « Terminé ! » d'un visiteur sans compte : l'invité vient d'être créé (#1092, #1094)
    $(document).ajaxSuccess(function(event, xhr) {
      if (xhr.getResponseHeader('X-Ikurso-Gasto') === 'kreita') {
        spuri('Mode invité', 'Invité créé', window.location.pathname);
      }
    });

    // méthode pour afficher la popup modale pour choisir un nouveau mot de passe si l'url contient novigiPasvorton
    $url = window.location.href;
    if ($url.indexOf("novigiPasvorton=")>-1) {
      $('#novigi_pasvorton').modal('open');
    }

    // connexion unique : arrivée depuis un autre site (nilegu), on ouvre la fenêtre de connexion
    if ($url.indexOf("retour=")>-1 && $('#konektigxi').length) {
      $('#konektigxi').modal('open');
      sxargiGoogle();
    }


    // méthode pour les selecteurs de date dans la partie administration
    //$('#debut_protokolo').pickadate({format: 'yyyy-mm-dd',format_submit: 'yyyy-mm-dd'});
    //$('#fin_protokolo').pickadate({format: 'yyyy-mm-dd',format_submit: 'yyyy-mm-dd'});

    $(document).ajaxStart(function() {
        $(document.body).css({'cursor' : 'progress'});
    }).ajaxStop(function() {
        $(document.body).css({'cursor' : 'default'});
    });



    // QCM
    // Chaque clic sur une proposition est envoyé pour les statistiques des questions difficiles (anonymes,
    // api/QcmAPI.php) : sans attendre la réponse, et un envoi raté ne change rien pour l'élève.
    function sendiQcmRespondon($input) {
      var lecionero = parseInt($input.closest(".qcm").data("lecionero"), 10);
      if (!lecionero || !window.fetch) return;
      var $demando = $input.closest(".qcm_demando");
      var provo = ($demando.data("provoj") || 0) + 1;
      $demando.data("provoj", provo);
      try {
        fetch($cheminAbsolu + "api.php?path=qcm", {
          method: "POST", credentials: "same-origin", keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lecionero_id: lecionero, demando: $demando.index() + 1,
            propono: parseInt($input.val(), 10), provo: provo, fonto: "retejo" })
        }).catch(function() {});
      } catch (e) {}
    }

    $( ".qcm_ok" ).click(function() {
      sendiQcmRespondon($(this));
      $(this).closest(".qcm_demando").addClass("farita"); // compté par la confirmation de « Terminé ! »
      var $lasta = $(this).data("lasta");
      if (!$lasta) {
        M.toast({html: 'Bravo !', classes: 'bravo'});
        $encours = $('.qcm_demando:visible');
        
        setTimeout(function(){
          $encours.next().removeClass("hide");
          $encours.addClass("hide");
         }, 1000);
      } else {
        M.toast({html: 'Bravo, vous avez trouvé toutes les bonnes réponses !', classes: 'bravo'});
        setTimeout(function(){
			$("#recapitulatif_qcm").removeClass("hide");
            $('.qcm_demando:visible').addClass("hide");
			$("#finiLecioneron_button").removeClass("hide");
       }, 1000);
        
      }
    });

    $( ".qcm_nok" ).click(function() {
       sendiQcmRespondon($(this));
       // indice de la proposition choisie (QCM, champ "indices"), sinon le message habituel
       var indico = $(this).data("indico");
       if (indico) {
         M.toast({html: $("<span>").text("Mauvaise réponse : " + indico).html(), displayLength: 7000});
       } else {
         M.toast({html: 'Mauvaise réponse, essayez encore !'});
       }
    });

  // exercice autocorrigé (qui ressemble du coup à un QCM)
    $( ".kontroliRespondon_button" ).click(function() {
      var $id = $(this).data("id");
      var $respondoLernanto = $("#"+$id).val();
      var $respondoKomputilo = $("#"+$id).data("reponse");
      var $lasta = $("#"+$id).data("lasta");

      if ($respondoLernanto!=$respondoKomputilo) {
        // Mauvaise réponse :
        M.toast({html: 'Mauvaise réponse, essayez encore !'});
      } else {
        // bonne réponse
        $("#"+$id).closest(".qcm_demando").addClass("farita");
      if (!$lasta) {
        // il reste d'autres questions, on passe à la suite;
        M.toast({html: 'Bravo !', classes: 'bravo'});

        $encours = $('.qcm_demando:visible');
        
        setTimeout(function(){
          $encours.next().removeClass("hide");
          $encours.addClass("hide");
         }, 1000);
      } else {
        // c'est la dernière question, on affiche le récapitulatif et le bouton "fini"
        M.toast({html: 'Bravo, vous avez trouvé toutes les bonnes réponses !', classes: 'bravo'});
        setTimeout(function(){
      $("#recapitulatif_qcm").removeClass("hide");
            $('.qcm_demando:visible').addClass("hide");
      $("#finiLecioneron_button").removeClass("hide");
       }, 1000);
        
      }
    }
    }); 

$("textarea").on('change keyup paste', function() {
	// permet de recliquer sur le bouton sauvegarder si on change la valeur d'un champ
  $("#registriEkzercaron_button").removeClass("disabled");
	
  var $id=$(this).attr('id');
  console.log($id);
  var $vortoj = $(this).data("vortoj");
  if ($vortoj) {
    console.log("vortoj");
    var skribitajVortoj = $(this).val().trim().split(' ').length;
    if (skribitajVortoj<$vortoj) {
      console.log($vortoj-skribitajVortoj);
      $("#vortojPorVerki_"+$id).html(($vortoj-skribitajVortoj)+"\xa0vortojn\xa0por\xa0verki");

    } else {
        console.log("2:"+$vortoj-skribitajVortoj);
        $("#vortojPorVerki_"+$id).html("");      
    }
  }
});

// permet de recliquer sur le bouton sauvegarder si on change la valeur d'un champ
$("input").on('change keyup paste', function () {
  $("#registriEkzercaron_button").removeClass("disabled");
});


$('#eniri_identigilo,#eniri_pasvorto').keyup(function(e) {    
   if(e.keyCode == 13) { // KeyCode de la touche entrée
          $( "#connection_button" ).click();
 }
});

// fonction pour les exercices dont la réponse est en base : on souligne en vert si on a la bonne réponse
$(".korektebla").focusout( function () {
  console.log("korektebla : ligne 155");
  $ekzercero = $(this).data('ekzercero');
  $studanto = $(this).data('studanto');
  $formulaire = $(this);
  $respondo=$formulaire.val();
  if ($respondo!="") {
          $.ajax({
          url : $cheminAbsolu+'ajax/memkorektado.php',
          type : 'GET',
          dataType : 'json',
          data : "ekzercero="+$ekzercero+"&studanto="+$studanto+"&respondo="+encodeURIComponent($respondo)+"&korekteblaEkzerco=true",
          success : function(reponse, statut){ 
              if (reponse && reponse.mesagxo=="ok") {
                $formulaire.addClass("valid");
                $formulaire.before( "<i class=\"material-icons prefix\" style=\"color:green;vertical-align:bottom\" >check</i>" );
              } else {
                $formulaire.removeClass("valid");
                $formulaire.prev('i').remove();
              }
          },
          error : function(request, error) {
            console.log("request : "+request+" / error : "+error);
            alert("Erreur interne, contactez les administrateurs");

          }
      });
  }
});

// fonction pour les exercices dont la réponse N'est PAS en base : on se contente de sauvegarder la réponse 
$(".nekorektebla").focusout( function () {
  console.log("nekorektebla : ligne 185");
  $ekzercero = $(this).data('ekzercero');
  $studanto = $(this).data('studanto');
  $formulaire = $(this);
  $respondo=$formulaire.val();
  if ($respondo!="") {
          $.ajax({
          url : $cheminAbsolu+'ajax/memkorektado.php',
          type : 'GET',
          dataType : 'json',
          data : "ekzercero="+$ekzercero+"&studanto="+$studanto+"&respondo="+encodeURIComponent($respondo)+"&korekteblaEkzerco=false",
          success : function(reponse, statut){ 
              console.log("sauvegarde OK");
          },
          error : function(request, error) {
            console.log("request : "+request+" / error : "+error);
            alert("Erreur interne, contactez les administrateurs");

          }
      });
  }
});

// exercices « phrase à trous » (plenigu) et « phrase à menus » (elektlisto), #1056 :
// la phrase complète est recomposée à partir du texte et des champs, puis enregistrée comme une réponse ordinaire
function frazoTeksto($frazo) {
  var teksto = "";
  $frazo.contents().each(function () {
    if (this.nodeType === 3) {
      teksto += this.nodeValue;
    } else if ($(this).is(".frazo-kampo")) {
      teksto += $(this).val();
    } else if (!$(this).is("input[type=hidden], i.frazo-bone")) {
      teksto += $(this).text();
    }
  });
  return teksto.replace(/[\s\u00a0\u202f]+/g, " ").trim();
}

// en quittant un champ, la phrase est aussi enregistrée : une case laissée vide peut être la bonne réponse
$(document).on("input change focusout", ".frazo-kampo", function () {
  var $frazo = $(this).closest(".frazo");
  $frazo.find("input[name^=res_]").val(frazoTeksto($frazo));
  if ($(this).is("input")) {
    $(this).attr("size", Math.max(2, $(this).val().length + 1));
  }
});

// une seule requête à la fois par phrase, sinon une réponse ancienne peut écraser la dernière en base
function sendiFrazon($frazo) {
  var respondo = $frazo.find("input[name^=res_]").val();
  var menuoVaka = $frazo.find("select.frazo-kampo").filter(function () { return $(this).val() === ""; }).length > 0;
  if ($frazo.data("sendata") || respondo === "" || menuoVaka || respondo === $frazo.data("sendita")) {
    return;
  }
  var korektebla = $frazo.data("korektebla") === true;
  $frazo.data("sendata", true).data("sendita", respondo);
  $.ajax({
    url : $cheminAbsolu+'ajax/memkorektado.php',
    type : 'GET',
    dataType : 'json',
    data : {ekzercero: $frazo.data("ekzercero"), respondo: respondo, korekteblaEkzerco: korektebla ? "true" : "false"},
    success : function(reponse) {
      $frazo.find("i.frazo-bone").remove();
      if (korektebla && reponse && reponse.mesagxo == "ok") {
        $frazo.addClass("valid").prepend('<i class="material-icons tiny frazo-bone">check</i>');
      } else {
        $frazo.removeClass("valid");
      }
    },
    error : function(request, error) {
      console.log("request : "+request+" / error : "+error);
      alert("Erreur interne, contactez les administrateurs");
    },
    complete : function() {
      $frazo.data("sendata", false);
      sendiFrazon($frazo); // la phrase a pu changer pendant l'envoi
    }
  });
}

$(document).on("change focusout", ".frazo-kampo", function () {
  sendiFrazon($(this).closest(".frazo"));
});

$(".qcm_ekzameno input[type='radio']").click( function () {
  console.log("radio : ligne 210");
  $ekzercero = $(this).data('ekzercero');
  $studanto = $(this).data('studanto');
  $respondo=$(this).val();
  console.log("response : "+$respondo);
  if ($respondo!="") {
          $.ajax({
          url : $cheminAbsolu+'ajax/memkorektado.php',
          type : 'GET',
          dataType : 'json',
          data : "ekzercero="+$ekzercero+"&studanto="+$studanto+"&respondo="+encodeURIComponent($respondo)+"&korekteblaEkzerco=false",
          success : function(reponse, statut){ 
              console.log("sauvegarde OK");
          },
          error : function(request, error) {
            console.log("request : "+request+" / error : "+error);
            alert("Erreur interne, contactez les administrateurs");

          }
      });
  }
});

function rechercherVorton($pattern,$kurso) {
        $.ajax({
          url : $cheminAbsolu+'ajax/rechercherVorton.php',
          type : 'GET',
          dataType : 'html',
          // niveau choisi dans le filtre du lexique, pour un élève ou un invité (#391)
          data : {pattern: $pattern, kurso: $kurso, nivelo: $("#vortlisto_nivelo").val() || ""},
          success : function(reponse, statut){ 
              $("#vortlisto").replaceWith(reponse);
          },
          error : function(request, error) {
            console.log("request : "+request+" / error : "+error);
            alert("Erreur interne, contactez les administrateurs");

          }
      });
}

$("#pattern").on('keyup', function () {
  $pattern = $(this).val();
  $kurso = $(this).data("kurso");
  rechercherVorton($pattern,$kurso);
});

// poubelle du lexique et du récapitulatif de la révision : retirer un mot de la révision, ou l'y remettre (#914)
function forigiVorton(vorto_id, forigi, sukceso) {
  $.ajax({
    url : $cheminAbsolu+'ajax/forigiVorton.php',
    type : 'POST',
    dataType : 'json',
    data : {vorto_id: vorto_id, forigi: forigi},
    success : function(reponse) {
      if (reponse.mesagxo=="ok") {
        sukceso();
      }
    },
    error : function() {
      M.toast({html: "Le mot n'a pas pu être modifié, réessayez plus tard.", displayLength: 4000});
    }
  });
}

$(document).on('click', '#vortlisto .forigi_vorton', function (e) {
  e.preventDefault();
  var forigi = $(this).data("forigi");
  forigiVorton($(this).data("vorto_id"), forigi, function () {
    M.toast({html: forigi==1 ? "Ce mot ne sera plus proposé à la révision." : "Ce mot est de nouveau proposé à la révision.", displayLength: 3000});
    rechercherVorton($("#pattern").val(),$("#pattern").data("kurso"));
  });
});

$(document).on('click', '#malbonaj_respondoj .forigi_vorton', function (e) {
  e.preventDefault();
  var $ligilo = $(this);
  var forigi = $ligilo.data("forigi");
  forigiVorton($ligilo.data("vorto_id"), forigi, function () {
    $ligilo.data("forigi", forigi==1 ? 0 : 1).attr("data-forigi", forigi==1 ? 0 : 1);
    $ligilo.attr("title", forigi==1 ? "Réviser de nouveau ce mot" : "Ne plus réviser ce mot");
    $ligilo.attr("aria-label", $ligilo.attr("title"));
    $ligilo.find("i").text(forigi==1 ? "restore_from_trash" : "delete_outline");
    $ligilo.closest("li").toggleClass("forigita", forigi==1);
  });
});

$("#vortlisto_nivelo").on('change', function () {
  rechercherVorton($("#pattern").val(),$("#pattern").data("kurso"));
});

$("#button_rechercher").click(function() {
  $pattern = $("#pattern").val();
  $kurso = $("#pattern").data("kurso");
  console.log($kurso);
  rechercherVorton($pattern,$kurso);
});

$( "#serchi_protokolon_button").click(function() {
  if ($( "#debut_protokolo" ).val()!="") {
    var $debut = new Date($( "#debut_protokolo" ).val()).toISOString().substring(0, 10);
  } else {
    var $debut ="";
  }
  if ($( "#fin_protokolo" ).val()!="") {
    var $fin = new Date($( "#fin_protokolo" ).val()).toISOString().substring(0, 10);
} else {
  var $fin="";
}
    console.log($debut);
          $.ajax({
          url : $cheminAbsolu+'ajax/sercxiProtokolon.php',
          type : 'GET',
          dataType : 'html',
          data : 'debut='+$debut+"&fin="+$fin+"&persono="+$( "#persono_protokolo" ).val()+"&type="+$( "#type_protokolo" ).val(),
          success : function(reponse, statut){ 
                $("#resultat_recherche_protokolo").html(reponse);
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
});

  	$( "#connection_button" ).click(function() {
  		$("#connection_button").addClass("disabled");
  		$.ajax({
       		url : $cheminAbsolu+'ajax/eniri.php',
       		type : 'POST',
       		dataType : 'json',
       		data : 'identigilo='+encodeURIComponent($( "#eniri_identigilo" ).val())+"&pasvorto="+encodeURIComponent($( "#eniri_pasvorto" ).val()),
       		success : function(reponse, statut){ 
           		if (reponse.mesagxo!="ok") {
           			if (reponse.type=="identigilo") {
           				$("#eniri_identigilo_helper").attr('data-error',reponse.mesagxo);
           				$("#eniri_identigilo").addClass("invalid");
           			}
                // cas où la personne n'a pas activé son message
                if (reponse.type=="ne_aktivigita") {
                  $("#eniri_identigilo_helper").attr('data-error',reponse.mesagxo);
                  $("#eniri_identigilo").addClass("invalid"); 
                  $('#sendi_denove_aktivigilo_button').removeClass("hide");
                }
           			if (reponse.type=="pasvorto") {
           				$("#eniri_pasvorto_helper").attr('data-error',reponse.mesagxo);
           				$("#eniri_pasvorto").addClass("invalid");	
           			}
           			return false;
           		} else {
           			// url absolue = retour vers un autre site autorisé (nilegu), vérifiée côté serveur
           			window.location = /^https?:\/\//.test(reponse.url) ? reponse.url : $urlracine+reponse.url;
           		}
       		},
       		error : function() {
       			alert("Erreur interne, contactez les administrateurs");
       		}
    	});
	});

  	$( "#inscription_button" ).click(function() {
  		$("#inscription_button").addClass("disabled");
		
  		$.ajax({
       		url : $cheminAbsolu+'ajax/aligxi.php',
       		type : 'POST',
       		dataType : 'json',
       		data : 'identigilo='+encodeURIComponent($( "#aligxi_identigilo" ).val())+"&pasvorto="+encodeURIComponent($( "#aligxi_pasvorto" ).val())+"&retadreso="+encodeURIComponent($("#aligxi_retadreso").val()),
       		success : function(reponse, statut){ 
           		if (reponse.mesagxo!="ok") {
           			if (reponse.type.startsWith("retadreso")) {
           				$("#aligxi_retadreso_helper").attr('data-error',reponse.mesagxo);
           				$("#aligxi_retadreso").addClass("invalid");	
           				$("#helpo-retadreso").hide();
           			}
           			if (reponse.type.startsWith("identigilo")) {

           				$("#aligxi_identigilo_helper").attr('data-error',reponse.mesagxo);
           				$("#aligxi_identigilo").addClass("invalid");
           				$("#helpo-identigilo").hide();
           			}
           			if (reponse.type=="pasvorto") {
           				$("#aligxi_pasvorto_helper").attr('data-error',reponse.mesagxo);
           				$("#aligxi_pasvorto").addClass("invalid");	
           			}
           			return false;
           		} else {
           			spuri('Compte', 'Inscription', reponse.gasto ? 'depuis le mode invité' : 'directe');
           			// On affiche un message qui indique qu'il faut valider le mail
           			//$('#aligxi').closeModal();
           			$('#parto1').addClass("hide");
           			$('#parto2').removeClass("hide");
           			$('#footer-creer-compte').addClass("hide");
           			$('#footer-renvoyer-activation').removeClass("hide");
           		}
       		},
       		error : function() {
       			alert("Erreur interne, contactez les administrateurs");
       		}
    	});
	});

    // Inscription avec le "kurso de esperanto"
  $( "#inscription_kurso_button" ).click(function() {
      $.ajax({
          url : $cheminAbsolu+'ajax/aligxi_kurso.php',
          type : 'GET',
          dataType : 'json',
          data : 'identigilo='+encodeURIComponent($( "#aligxi_kurso_identigilo" ).val())+"&pasvorto="+encodeURIComponent($( "#aligxi_kurso_pasvorto" ).val())+"&retadreso="+encodeURIComponent($("#aligxi_kurso_retadreso").val()),
          success : function(reponse, statut){ 
              if (reponse.mesagxo!="ok") {
                if (reponse.type.startsWith("retadreso")) {
                  $("#aligxi_kurso_retadreso_helper").attr('data-error',reponse.mesagxo);
                  $("#aligxi_kurso_retadreso").addClass("invalid"); 
                  $("#helpo-retadreso").hide();
                }
                if (reponse.type.startsWith("identigilo")) {

                  $("#aligxi_kurso_identigilo_helper").attr('data-error',reponse.mesagxo);
                  $("#aligxi_kurso_identigilo").addClass("invalid");
                  $("#helpo-identigilo").hide();
                }
                if (reponse.type=="pasvorto") {
                  $("#aligxi_kurso_pasvorto_helper").attr('data-error',reponse.mesagxo);
                  $("#aligxi_kurso_pasvorto").addClass("invalid");  
                }
                return false;
              } else {
                // On affiche un message qui indique qu'il faut valider le mail
                //$('#aligxi').closeModal();
                $('#parto1_kurso').addClass("hide");
                $('#parto2_kurso').removeClass("hide");
              }
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
  });


    $("#aperigi_novigi_pasvorton_button").click(function () {
      $('#konektigxi').modal('close');
      $('#sendi_novan_pasvorton').modal('open');
    });

$("#sendi_novan_pasvorton_button").click(function () {
      $('#sendi_novan_pasvorton_button').addClass("disabled");
            $.ajax({
          url : $cheminAbsolu+'ajax/sendiNovanPasvorton.php',
          type : 'GET',
          dataType : 'json',
          data : 'retadreso='+encodeURIComponent($("#sendi_novan_pasvorton_retadreso").val()),
          success : function(reponse, statut){ 
              if (reponse.mesagxo!="ok") {
                 $("#sendi_novan_pasvorton_retadreso_helper").attr('data-error',reponse.mesagxo);
                 $("#sendi_novan_pasvorton_retadreso").addClass("invalid"); 
                 //$("#helpo-retadreso").hide(); // pas besoin de placeholder ?
                return false;
              } else {
                // On affiche un message qui indique qu'il faut cliquer sur le mail
                //$('#aligxi').closeModal();
                $('#sendi_novan_pasvorton_parto1').addClass("hide");
                $('#sendi_novan_pasvorton_parto2').removeClass("hide");
                $('#sendi_novan_pasvorton_footer1').addClass("hide");
                $('#sendi_novan_pasvorton_footer2').removeClass("hide");
              }
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
    });

// si on retape quelque chose dans le champ de connection ou d'inscription, on retire le style disabled
$("#konektigxi_parto1 input").keypress(function() {
  $("#connection_button").removeClass("disabled");
});

$("#parto1 input").keypress(function() {
  $("#inscription_button").removeClass("disabled");
});

$("#sendi_novan_pasvorton_parto1 input").keypress(function() {
  $("#sendi_novan_pasvorton_button").removeClass("disabled");
});

$("#sendi_denove_aktivigilo_button").click(function () {
      $('#sendi_denove_aktivigilo_button').addClass("disabled");
            $.ajax({
          url : $cheminAbsolu+'ajax/sendiDenoveAktivigilon.php',
          type : 'GET',
          dataType : 'json',
          data : 'identigilo='+encodeURIComponent($( "#eniri_identigilo" ).val()),
          success : function(reponse, statut){ 
              if (reponse.mesagxo!="ok") {
                 $("#eniri_identigilo_helper").attr('data-error',reponse.mesagxo);
                 $("#eniri_identigilo").addClass("invalid"); 
                return false;
              } else {
                  $("#konektigxi_parto1").addClass("hide");
                  $("#konektigxi_parto2").removeClass("hide");
                  $("#footer-konektigxi1").addClass("hide");
                  $("#footer-konektigxi2").removeClass("hide");
              }
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
    });

$("#fermi_konektigxi_button").click(function () {
   $("#konektigxi_parto1").removeClass("hide");
   $("#konektigxi_parto2").addClass("hide");
   $("#footer-konektigxi1").removeClass("hide");
   $("#footer-konektigxi2").addClass("hide");
});

$("#novigi_pasvorton_sendi_button").click(function () {
      $('#novigi_pasvorton_sendi_button').addClass("disabled");
            $.ajax({
          url : $cheminAbsolu+'ajax/novigiPasvorton.php',
          type : 'GET',
          dataType : 'json',
          data : 'pasvorto='+encodeURIComponent($("#novigi_pasvorton_pasvorto").val())+"&aktivigo="+encodeURIComponent($( "#novigi_pasvorton_aktivigo" ).val())+"&retadreso="+encodeURIComponent($( "#novigi_pasvorton_retadreso" ).val()),
          success : function(reponse, statut){ 
              // la clef d'activation est erronée
              if (reponse.mesagxo!="ok") {
                 $("#novigi_pasvorton_helper").attr('data-error',reponse.mesagxo);
                 $("#novigi_pasvorton_pasvorto").addClass("invalid"); 
                return false;
              } else {
                // On affiche un message qui indique qu'il faut valider le mail
                //$('#aligxi').closeModal();
                $('#novigi_pasvorton_parto1').addClass("hide");
                $('#novigi_pasvorton_parto2').removeClass("hide");
                $('#novigi_pasvorton_footer1').addClass("hide");
                $('#novigi_pasvorton_footer2').removeClass("hide");
              }
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
    });

	$("#registriEkzercaron_button").click(function() {
		$("#registriEkzercaron_button").addClass("disabled");
		$.ajax({
       		url : $cheminAbsolu+'ajax/registriEkzercaron.php',
       		type : 'GET',
       		dataType : 'json',
       		data : $("#chefa_form :input").serialize()+"&lecionero_id="+$("#registriEkzercaron_button").data('lecionero_id')+"&leciono="+$("#registriEkzercaron_button").data('leciono')+"&kurso="+$("#registriEkzercaron_button").data('kurso')+"&ekdato="+$("#registriEkzercaron_button").data('ekdato'),
       		success : function(reponse, statut){ 
            if (reponse.type=="pas fini") {
                //Materialize.toast(reponse.mesagxo, 4000);
                console.log(reponse.gxustajRespondoj);
                // on passe en vert les réponses justes
                for (index = 0; index < reponse.gxustajRespondoj.length; ++index) {
                    $('#'+reponse.gxustajRespondoj[index]).addClass("valid");
                }
                console.log(reponse.malgxustajRespondoj);
                for (index = 0; index < reponse.malgxustajRespondoj.length; ++index) {
                    $('#'+reponse.malgxustajRespondoj[index]).removeClass("valid");
                }
                M.toast({html: reponse.mesagxo});
            }
       			if (reponse.mesagxo=="ok") {
                //on pourrait peut être factorisé avec les lignes précédentes ? Qu'on passe en vert que ce soit fini ou pas
                for (index = 0; index < reponse.gxustajRespondoj.length; ++index) {
                    $('#'+reponse.gxustajRespondoj[index]).addClass("valid");
                }
                console.log(reponse.malgxustajRespondoj);
                for (index = 0; index < reponse.malgxustajRespondoj.length; ++index) {
                    $('#'+reponse.malgxustajRespondoj[index]).removeClass("valid");
                }
              window.location = $urlracine+reponse.url;
       			}
       		},
       		error : function() {
       			alert("Erreur interne, contactez les administrateurs");
       		}
    	});
	});
	
	$("#registriKorektadon_button").click(function() {
		$("#registriKorektadon_button").addClass("disabled");
		// Trumbowyg ne recopie plus l'éditeur dans le textarea après une composition de caractère restée ouverte
		// (touche morte « ^ » puis « o » selon le navigateur) : on recopie tout juste avant l'envoi,
		// sinon la fin de l'introduction, de la conclusion ou d'un commentaire est perdue
		$("#chefa_form textarea.trumbowyg").each(function() {
			var redaktilo = $(this).data("trumbowyg");
			// en mode HTML (éditeur caché), c'est le textarea qui est à jour
			if (redaktilo && !redaktilo.$box.hasClass("trumbowyg-editor-hidden")) { redaktilo.syncTextarea(); }
		});
		$.ajax({
       		url : $cheminAbsolu+'ajax/registriKorektadon.php',
       		type : 'POST',
       		dataType : 'json',
       		data : $("#chefa_form :input").serialize()+"&leciono_id="+$("#registriKorektadon_button").data('leciono_id')+"&studanto_id="+$("#registriKorektadon_button").data('studanto')+"&leciono="+$("#registriKorektadon_button").data('leciono')+"&kurso="+$("#registriKorektadon_button").data('kurso'),
       		success : function(reponse, statut){ 
				window.location = $urlracine+reponse.url;
       		},
       		error : function(jqXHR, textStatus, errorThrown) {
				console.log(jqXHR.responseText);
				console.log("erreur : textStatus : "+textStatus);
				console.log("erreur : errorThrown : "+errorThrown);
       			alert("Erreur interne, contactez les administrateurs : "+textStatus);
       		}
    	});
	});

	// Aide de l'IA (korektiLecionon.php) : le brouillon remplit le formulaire, le correcteur relit puis envoie lui-même
	function iaHelpoMesagxo(teksto) {
		$("#ia_helpo_mesagxo").text(teksto);
	}
	function iaHelpoFino(teksto) {
		$("#iaHelpo_button, #registriKorektadon_button").removeClass("disabled");
		iaHelpoMesagxo(teksto);
	}
	// éditeur Trumbowyg : contenu remplacé et bloc déplié, pour que le correcteur voie ce qu'il doit relire
	function iaHelpoPlenigi($kampo, html) {
		$kampo.trumbowyg("html", html || "");
		var $listo = $kampo.closest(".collapsible");
		if (html && $listo.length) { $listo.collapsible("open", 0); }
	}
	function iaHelpoMontri(korektado) {
		$.each(korektado.respondoj, function(i, r) {
			// une réponse déjà acceptée par la correction automatique n'a pas de commentaire à remplir
			var $korekto = $("textarea[name='korekto" + r.id + "']");
			if (!$korekto.length) { return; }
			iaHelpoPlenigi($korekto, r.korekto);
			$("input[type='checkbox'][name='bonaRespondo" + r.id + "']").prop("checked", r.gxusta);
			if (r.poentoj !== null) {
				$("#noto" + r.id).val(String(r.poentoj)).formSelect();
				$korekto.closest(".collapsible").collapsible("open", 0);
			}
		});
		iaHelpoPlenigi($("textarea[name='konkludo']"), korektado.konkludo);
		iaHelpoFino("La correction est préparée : relisez-la, modifiez-la si besoin, puis envoyez-la à l'élève en bas de la page. L'IA peut se tromper.");
	}
	function iaHelpoRicevi(respondo, restas) {
		if (respondo.stato === "farita") {
			iaHelpoMontri(respondo.korektado);
		} else if (respondo.stato === "atendas" && restas > 0) {
			setTimeout(function() { iaHelpoDemandi(restas - 1); }, 5000);
		} else {
			iaHelpoFino(respondo.mesagxo || "L'IA n'a pas répondu. Réessayez dans quelques minutes.");
		}
	}
	function iaHelpoDatumoj() {
		return {studanto_id: $("#iaHelpo_button").data("studanto"), leciono_id: $("#iaHelpo_button").data("leciono_id")};
	}
	function iaHelpoEraro(jqXHR) {
		iaHelpoFino((jqXHR.responseJSON && jqXHR.responseJSON.mesagxo) || "L'IA n'a pas répondu. Réessayez dans quelques minutes.");
	}
	// état de la demande en cours, toutes les 5 secondes
	function iaHelpoDemandi(restas) {
		$.ajax({url: $cheminAbsolu + "ajax/petiIaHelpon.php", type: "GET", dataType: "json", cache: false, data: iaHelpoDatumoj()})
			.done(function(respondo) { iaHelpoRicevi(respondo, restas); })
			.fail(iaHelpoEraro);
	}
	function iaHelpoPeti() {
		$("#ia_helpo_konfirmo").remove();
		// pas d'envoi pendant la préparation : la correction partirait à moitié remplie
		$("#iaHelpo_button, #registriKorektadon_button").addClass("disabled");
		iaHelpoMesagxo("L'IA prépare la correction, cela peut prendre une minute ou deux…");
		$.ajax({url: $cheminAbsolu + "ajax/petiIaHelpon.php", type: "POST", dataType: "json", data: iaHelpoDatumoj()})
			.done(function(respondo) { iaHelpoRicevi(respondo, 72); })
			.fail(function(jqXHR) {
				// délai dépassé en route (504, connexion coupée) : la préparation continue sur le serveur
				if (jqXHR.status === 0 || jqXHR.status === 502 || jqXHR.status === 504) {
					setTimeout(function() { iaHelpoDemandi(72); }, 5000);
				} else {
					iaHelpoEraro(jqXHR);
				}
			});
	}
	$("#iaHelpo_button").click(function() {
		if ($(this).hasClass("disabled")) { return; }
		var plena = $("#chefa_form textarea[name^='korekto'], #chefa_form textarea[name='konkludo']").filter(function() {
			return $("<div>").html($(this).trumbowyg("html")).text().trim() !== "";
		}).length > 0;
		if (!plena) {
			iaHelpoPeti();
			return;
		}
		$("#ia_helpo_konfirmo").remove();
		$("<div id='ia_helpo_konfirmo' class='card-panel amber lighten-5' role='alert'></div>")
			.append($("<p></p>").text("Vous avez déjà écrit des commentaires ou une conclusion. L'IA va les remplacer."))
			.append($("<button type='button' class='btn waves-effect waves-light light-blue darken-1'>Remplacer</button>").click(iaHelpoPeti))
			.append(" ")
			.append($("<button type='button' class='btn-flat waves-effect'>Annuler</button>").click(function() { $("#ia_helpo_konfirmo").remove(); }))
			.appendTo("#ia_helpo");
	});

  // on voudrait que quand on coche la case verte, ca mette le maximum de points
  $('input[name^="bonaRespondo"]').change(function() {
    $name = $(this).attr('name');
    $id = $name.substring(12);
    console.log($id);
    if( $(this).is(':checked')){
      MaxOpt=$('#noto'+$id+' option').length-1;
      console.log(MaxOpt);
      $('#noto'+$id).prop('selectedIndex', MaxOpt );
    }
  });

	

	// « Terminé ! » alors que le QCM de la page n'est pas fini : sans doute un clic par erreur (le QCM a beaucoup
	// de questions sur certaines pages). Le QCM reste facultatif (#1109) : on demande seulement confirmation, sur la page.
	$("#finiLecioneron_button").click(function(e) {
		var restantaj = $(".qcm_demando").not(".farita").length;
		if (restantaj > 0 && !$(this).data("qcm-akceptita")) {
			e.preventDefault();
			e.stopImmediatePropagation();
			montriQcmKonfirmon(restantaj);
		}
	});
	function montriQcmKonfirmon(restantaj) {
		$("#qcm_konfirmo").remove();
		var teksto = restantaj > 1 ? "Il reste " + restantaj + " questions au QCM de cette page." : "Il reste une question au QCM de cette page.";
		var $kesto = $("<div id='qcm_konfirmo' class='card-panel amber lighten-5' role='alert'></div>")
			.append($("<p></p>").text(teksto + " Voulez-vous le terminer avant de passer à la suite ?"))
			.append($("<a href='#!' class='btn waves-effect waves-light light-blue darken-1' id='qcm_fini'>Finir le QCM</a>"))
			.append(" ")
			.append($("<a href='#!' class='btn-flat waves-effect' id='qcm_preterpasi'>Passer à la suite</a>"));
		$("#finiLecioneron_button").after($kesto);
		$("#qcm_fini").click(function(e) {
			e.preventDefault();
			$("#qcm_konfirmo").remove();
			var $nuna = $(".qcm_demando:visible").first();
			if ($nuna.length) {
				$("html, body").animate({scrollTop: Math.max(0, $nuna.offset().top - 80)}, 300);
			}
		});
		$("#qcm_preterpasi").click(function(e) {
			e.preventDefault();
			$("#qcm_konfirmo").remove();
			$("#finiLecioneron_button").data("qcm-akceptita", true).click();
		});
	}
	$("#finiLecioneron_button").click(function() {
		$("#finiLecioneron_button").addClass("disabled");
		$.ajax({
       		url : $cheminAbsolu+'ajax/finiLecioneron.php',
       		type : 'GET',
       		dataType : 'json',
       		data : "lecionero_id="+$("#finiLecioneron_button").data('lecionero_id')+"&leciono="+$("#finiLecioneron_button").data('leciono')+"&kurso="+$("#finiLecioneron_button").data('kurso')+"&ekdato="+$("#finiLecioneron_button").data('ekdato'),
       		success : function(reponse, statut){ 
       			if (reponse.mesagxo=="aucune url suivante") {
       				alert("leçon suivante inconnu, contactez les administrateurs");
       			} else if (reponse.mesagxo=="ok") {
       				spuri('Cours', 'Section terminée', $("#finiLecioneron_button").data('kurso')+' leçon '+$("#finiLecioneron_button").data('leciono'));
       				window.location = $urlracine+reponse.url;
       			} else {
       				alert("mauvais message de retour, contactez les administrateurs")
       			}
       		},
       		error : function() {
       			alert("Erreur interne, contactez les administrateurs");
       		}
    	});
	});

	$("#kontroliQCM_button").click(function() {
		$.ajax({
       		url : $cheminAbsolu+'ajax/kontroliQCM.php',
       		type : 'GET',
       		dataType : 'json',
       		data : $("#chefa_form :input").serialize()+"&lecionero_id="+$("#kontroliQCM_button").data('lecionero_id')+"&leciono="+$("#kontroliQCM_button").data('leciono')+"&kurso="+$("#kontroliQCM_button").data('kurso')+"&ekdato="+$("#kontroliQCM_button").data('ekdato'),
       		success : function(reponse, statut){ 
       			if (reponse.mesagxo=="ko") {
       				// il y a des erreurs, on va les afficher
       				// for (erreur of reponse.eraroj) {
       				// 	$("#demando_"+erreur).addClass("qcmerr");
       				// }
       				alert("Relisez bien la leçon !");
       			} else if (reponse.mesagxo=="ok") {
       				window.location = $urlracine+reponse.url;
       			} else {
       				alert("mauvais message de retour, contactez les administrateurs")
       			}
       		},
       		error : function() {
       			alert("Erreur interne, contactez les administrateurs");
       		}
    	});
	});	


	// choix du mode de correction (#627) : le champ du correcteur connu n'apparaît que pour cette option
	$("input[name=korektada_elekto]").change(function() {
		var konato = $("input[name=korektada_elekto]:checked").val()=="konato";
		$("#konata_korektanto_ujo").toggle(konato);
		if (konato) { $("#konata_korektanto").focus(); }
	});

	$("#petiKorektanton_button").click(function() {
		$("#petiKorektanton_button").addClass("disabled");
		$.ajax({
       		url : $cheminAbsolu+'ajax/petiKorektanton.php',
       		type : 'GET',
       		dataType : 'json',
       		data : $("#chefa_form :input").serialize()+"&lecionero_id="+$("#petiKorektanton_button").data('lecionero_id')+"&leciono="+$("#petiKorektanton_button").data('leciono')+"&kurso="+$("#petiKorektanton_button").data('kurso')+"&ekdato="+$("#petiKorektanton_button").data('ekdato'),
       		success : function(reponse, statut){ 
       			if (reponse.mesagxo=="compteNonActif") {
       				alert("Votre compte n'a pas été activé, vous ne pouvez pas demander un correcteur. Vérifier dans vos e-mails et cliquez sur le lien d'activation");
       			} else if (reponse.mesagxo=="aucunExercice") {
					alert("Vous devez d'abord répondre aux exercices avant de demander un correcteur");
       			} else if (reponse.type=="elekto") { // mode de correction manquant ou incomplet (#627)
					alert(reponse.mesagxo);
					$("#petiKorektanton_button").removeClass("disabled");
       			} else if (reponse.mesagxo=="ok") {
       				window.location = $urlracine+reponse.url;
       			} else {
       				alert("mauvais message de retour, contactez les administrateurs")
       			}
       		},
       		error : function() {
       			alert("Erreur interne, contactez les administrateurs");
       		}
    	});
	});

	$("#sendiLecionon_button").click(function() {
		$("#sendiLecionon_button").addClass("disabled");
		$.ajax({
       		url : $cheminAbsolu+'ajax/sendiLecionon.php',
       		type : 'GET',
       		dataType : 'json',
       		data : $("#chefa_form :input").serialize()+"&lecionero_id="+$("#sendiLecionon_button").data('lecionero_id')+"&leciono="+$("#sendiLecionon_button").data('leciono')+"&kurso="+$("#sendiLecionon_button").data('kurso')+"&ekdato="+$("#sendiLecionon_button").data('ekdato'),
       		success : function(reponse, statut){ 
       			if (reponse.type=="korektanto") {
       				alert("Vous n'avez pas de correcteur d'attribué, veuillez contacter les administrateurs.");
       			} else if (reponse.type=="NeniuRespondo") {
					alert("Vous devez d'abord répondre aux exercices avant d'envoyer votre leçon à votre correcteur'");
       			} else if (reponse.mesagxo=="ok") {
       				window.location = $urlracine+reponse.url;
       			} else {
       				alert("mauvais message de retour, contactez les administrateurs : "+reponse)
       				console.log(reponse);
       			}
       		},
       		error : function() {
       			alert("Erreur interne, contactez les administrateurs");
       		}
    	});
	});

  $("#resendiLecionon_button").click(function() {
   $("#resendiLecionon_button").addClass("disabled");
    $.ajax({
          url : $cheminAbsolu+'ajax/resendiLecionon.php',
          type : 'GET',
          dataType : 'json',
          data : "leciono="+$("#resendiLecionon_button").data('leciono')+"&kurso="+$("#resendiLecionon_button").data('kurso')+"&studanto_id="+$("#resendiLecionon_button").data('studanto')+"&expediteur_ikurso="+$('#expediteur_ikurso').is(":checked"),
          success : function(reponse, statut){ 
            if (reponse.mesagxo=="ok") {
				M.toast({html: 'La leçon de votre élève a bien été renvoyée.'});              
			} else if (reponse.type=="NeniuRespondo") {	
				M.toast({html: 'Cette leçon est vide, aucun exercice à renvoyer.'});              
            } else {
              alert("mauvais message de retour, contactez les administrateurs : "+reponse)
              console.log(reponse);
            }
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
  });
  


// fonction spécifique au troisième niveau :

$("#kontroliRespondon_button").click(function() {
  $titolo = $(this).data("respondo");
  $("#respondo").html('<b>La lernanto respondis "'+$titolo+'"</b>');
  });


// fonction spécifique pour le "memorilo" (révision de vocabulaire)

// prononciation d'un mot (#712) : lexique et récapitulatif de la révision, ajoutés en AJAX après le chargement de la page
var sonoLudanta = null;
function ludiSonon(url) {
  if (sonoLudanta) {
    sonoLudanta.pause();
  }
  sonoLudanta = new Audio(url);
  var promeso = sonoLudanta.play();
  if (promeso && promeso.catch) {
    promeso.catch(function() {}); // lecture refusée par le navigateur : rien à signaler à l'élève
  }
}
$(document).on("click", "a.sono", function(e) {
  e.preventDefault();
  ludiSonon($(this).attr("href"));
});

// bouton avec avertissement (data-averto) : l'action n'est faite qu'après confirmation (#641)
$(document).on("click", "button[data-averto]", function(e) {
  if (!confirm($(this).data("averto"))) {
    e.preventDefault();
  }
});

function kontroliVorton(vorto_id,persono_id,respondo) {
      $.ajax({
          url : $cheminAbsolu+'ajax/kontroliVorton.php',
          type : 'GET',
          dataType : 'json',
          data : "vorto_id="+vorto_id+"&persono_id="+persono_id+"&respondo="+encodeURIComponent(respondo),
          success : function(reponse, statut){ 
            // après la réponse, juste ou fausse, on entend le mot
            if (reponse.sono) {
                ludiSonon(reponse.sono);
            }
            if (reponse.mesagxo=="ok") {
                M.toast({html: 'Bravo !', displayLength: 2000, classes: 'bravo'});
                 $encours = $('.memorilo_demando:visible');
                    setTimeout(function(){
                      $encours.next().removeClass("hide");
                      $encours.addClass("hide");
                      $('.memorilo_input:visible').focus(); // on met le focus sur le champ
                    }, 500);
            } else if (reponse.mesagxo=="ko") {
                M.toast({html: reponse.eraroj, displayLength: 5000});
                $encours = $('.memorilo_demando:visible');
                    setTimeout(function(){
                      $("#recapitulatif").removeClass("hide");
                      // poubelle : ne plus réviser ce mot (#914)
                      var forigi = "<a href='#!' class='forigi_vorton secondary-content' data-vorto_id='"+vorto_id+"' data-forigi='1' role='button' aria-label='Ne plus réviser ce mot' title='Ne plus réviser ce mot'><i class='material-icons'>delete_outline</i></a>";
                      $("#malbonaj_respondoj").prepend("<li class='collection-item row'><span>"+reponse.recapitulatif+"</span>"+forigi+"</li>");
                      $encours.next().removeClass("hide");
                      $encours.addClass("hide");
                      $('.memorilo_input:visible').focus(); // on met le focus sur le champ
                    }, 2000);
            }
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
}

// classe carte : memorilo_demando
// si on tape sur entrée ou sur le bouton

$(".memorilo_button").click(function() {
    var $vorto_id=$(this).data('vorto_id');
    var $persono_id=$(this).data('persono_id');
    var $input=$(this).data('input');
    var $respondo=$("#"+$input).val();
    $(this).addClass("disabled");
    kontroliVorton($vorto_id,$persono_id,$respondo);
});

$('.memorilo_input').keypress(function(e){
    if( e.which == 13 ){
        // la carte suivante s'affiche après la réponse : pas d'autre effet de la touche Entrée
        e.preventDefault();
        var $vorto_id=$(this).data('vorto_id');
        var $persono_id=$(this).data('persono_id');
        var $respondo=$(this).val();
        if ($respondo!="") {
          $(this).next().addClass("disabled")
          kontroliVorton($vorto_id,$persono_id,$respondo);
        }
    }
});

// eventoj

$('input[type=radio][name=radioGeographique]').change(function() {
  if ($('input[name=radioGeographique]:checked').val()=="France") {
    $("#detail_geographique").html("<input id='departemento' type='text' class='validate'><label for='departemento'>Numéro de Département</label>");
  }
  if ($('input[name=radioGeographique]:checked').val()=="Europe") {
    $("#detail_geographique").html("Europe");
  }
  if ($('input[name=radioGeographique]:checked').val()=="Ailleurs") {
    $("#detail_geographique").html("Ailleurs");
  }
  if ($('input[name=radioGeographique]:checked').val()=="Mondiaux") {
    $("#detail_geographique").html("Mondiaux");
  }
});

$("#registri_eventon").click(function(){
  console.log("registri");
  if ($('input[name=radioGeographique]:checked').val()==undefined) {
    alert("Merci de choisir un type d'événement parmi : France / Europe / Ailleurs / Mondiaux");
  } else {
    var $geographique;
    var $type=$('input[name=radioGeographique]:checked').val();
    if ($type=="France") {
      $geographique = $("#departemento").val();
      console.log("departement : "+$geographique);
    }
    var $priskribo = $("#priskribo").val();
    var $komenco = $("#komenco").val();
    var $fino = $("#fino").val();
    var $url = $("#url").val();
    var $mail = $("#mail").val();
    var $ajaxParametres = "type="+$type+"&geographique="+$geographique+"&priskribo="+$priskribo+"&url="+$url+"&mail="+$mail+"&komenco="+$komenco+"&fino="+$fino;
    console.log($ajaxParametres);
      $.ajax({
          url : $cheminAbsolu+'ajax/registriEventon.php',
          type : 'GET',
          dataType : 'json',
          data : $ajaxParametres,
          success : function(reponse, statut){ 
            if (reponse.mesagxo=="ok") {
                M.toast({html: 'Merci beaucoup !', displayLength: 2000});
                // TODO : mettre à jour le tableau
            } else if (reponse.mesagxo=="ko") {
                M.toast({html: reponse.eraroj, displayLength: 2000});
            }
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
  }
});

$('.edit_evento').css( 'cursor', 'pointer' );
$('.delete_evento').css( 'cursor', 'pointer' );

$(".edit_evento").click(function(){
  var $id=$(this).data("evento");
  console.log("edit : "+$id);
});


$(".delete_evento").click(function(){
  var $id=$(this).data("evento");
  console.log("edit : "+$id);
  $.ajax({
          url : $cheminAbsolu+'ajax/deleteEventon.php',
          type : 'GET',
          dataType : 'json',
          data : "id="+$id,
          success : function(reponse, statut){ 
            if (reponse.mesagxo=="ok") {
                 $("#row-"+$id).hide(1000);
            } else if (reponse.mesagxo=="ko") {
                M.toast({html: reponse.eraroj, displayLength: 2000});
            }
          },
          error : function() {
            alert("Erreur interne, contactez les administrateurs");
          }
      });
});

});

// Schéma des corrélatifs (#1110) : choisir un début et une fin donne le corrélatif et sa traduction.
$(document).on('click', '.korelativa-skemo .ks-karto', function () {
  var $karto = $(this);
  var $skemo = $karto.closest('.korelativa-skemo');
  $karto.siblings('.ks-karto').attr('aria-pressed', 'false');
  $karto.attr('aria-pressed', 'true');
  var komenco = $skemo.find('.ks-karto[data-komenco][aria-pressed="true"]').data('komenco');
  var fino = $skemo.find('.ks-karto[data-fino][aria-pressed="true"]').data('fino');
  var vorto = komenco + fino;
  var $kalkulo = $skemo.find('.ks-kalkulo').text(komenco + '- + -' + fino + ' = ');
  $kalkulo.append($('<b>').text(vorto));
  $skemo.find('.ks-traduko').text($skemo.data('vortoj')[vorto] || '');
});
