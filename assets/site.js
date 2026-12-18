/* =====================================================================
   Moteur du portfolio (template 3 « Terminal »).
   Il construit toutes les pages à partir de donnees.js.
   Tu n'as normalement pas besoin de modifier ce fichier.
   ===================================================================== */

(function () {
    'use strict';

    /* DONNEES est déclaré avec const dans donnees.js : on le lit directement */
    var D = DONNEES;
    var id = D.identite;
    var page = document.body.dataset.page;
    var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Les 6 compétences du bloc 1 (épreuve E5) */
    var COMPETENCES = {
        1: { court: 'Patrimoine', long: 'Gérer le patrimoine informatique' },
        2: { court: 'Incidents', long: 'Répondre aux incidents et aux demandes d\'assistance et d\'évolution' },
        3: { court: 'Présence en ligne', long: 'Développer la présence en ligne de l\'organisation' },
        4: { court: 'Projet', long: 'Travailler en mode projet' },
        5: { court: 'Mise à disposition', long: 'Mettre à disposition des utilisateurs un service informatique' },
        6: { court: 'Dév. professionnel', long: 'Organiser son développement professionnel' }
    };
    var NUMS = [1, 2, 3, 4, 5, 6];
    var CATEGORIES = {
        formation: { titre: 'En cours de formation', filtre: 'Formation' },
        stage1: { titre: 'En milieu professionnel, 1re année', filtre: 'Stage 1re année' },
        stage2: { titre: 'En milieu professionnel, 2e année', filtre: '2e année' }
    };
    var OPTIONS = {
        SISR: {
            nom: 'Solutions d\'infrastructure, systèmes et réseaux',
            metier: 'Systèmes & réseaux',
            texte: 'L\'option SISR forme des techniciens et administrateurs capables d\'installer, de sécuriser et de maintenir l\'infrastructure informatique d\'une organisation : serveurs, réseaux, postes de travail et services.',
            metiers: ['Administrateur systèmes et réseaux', 'Technicien support et déploiement', 'Technicien réseau', 'Analyste SOC (cybersécurité)']
        },
        SLAM: {
            nom: 'Solutions logicielles et applications métiers',
            metier: 'Développement d\'applications',
            texte: 'L\'option SLAM forme des développeurs capables de concevoir, de coder, de tester et de maintenir des applications web, mobiles ou métiers, et de gérer leurs bases de données.',
            metiers: ['Développeur web ou full stack', 'Développeur d\'applications mobiles', 'Développeur d\'applications métiers', 'Testeur et intégrateur']
        }
    };
    var O = OPTIONS[id.option] || OPTIONS.SISR;

    /* ---------- Outils ---------- */
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function el(x) { return document.getElementById(x); }
    function externe(lien) { return /^https?:/.test(lien); }
    function lienReal(r) { return 'realisation.html?id=' + encodeURIComponent(r.id); }
    function deux(n) { return (n < 10 ? '0' : '') + n; }
    function puces(liste) {
        return '<div class="puces">' + liste.map(function (t) { return '<span class="puce">' + esc(t) + '</span>'; }).join('') + '</div>';
    }
    var nomComplet = id.prenom + ' ' + id.nom;
    var initiales = (id.prenom.replace(/[^A-Za-zÀ-ÿ]/g, '').charAt(0) + id.nom.replace(/[^A-Za-zÀ-ÿ]/g, '').charAt(0)).toUpperCase() || 'SIO';
    var pseudo = id.prenom.replace(/[^A-Za-zÀ-ÿ]/g, '').toLowerCase() || 'etudiant';
    var aImage = function (r) { return r.image && !/realisation\.svg$/.test(r.image); };

    /* Couverture des compétences : nombre de réalisations par compétence */
    var compte = {};
    NUMS.forEach(function (n) { compte[n] = 0; });
    D.realisations.forEach(function (r) { r.competences.forEach(function (c) { if (compte[c] !== undefined) compte[c]++; }); });

    var ICONE_DOC = '<svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true"><path d="M3 1h9l5 5v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 1v5h5M6 11h8M6 15h8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
    var ICONE_LIEN = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4H3v13h13v-5M11 2h7v7M18 2l-9 9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
    function lienDoc(d) {
        var ext = externe(d.fichier);
        return '<a class="doc" href="' + esc(d.fichier) + '" target="_blank" rel="noopener">' + (ext ? ICONE_LIEN : ICONE_DOC) + '<span>' + esc(d.titre) + '</span></a>';
    }

    /* ---------- Écran de chargement : seulement à la première visite ---------- */
    if (page === 'accueil' && !reduit) {
        var dejaVu = false;
        try { dejaVu = sessionStorage.getItem('chargement-vu') === '1'; sessionStorage.setItem('chargement-vu', '1'); } catch (e) {}
        if (!dejaVu) {
            var ecran = document.createElement('div');
            ecran.className = 'chargement';
            ecran.setAttribute('aria-hidden', 'true');
            ecran.innerHTML = '<span>0</span><small>CHARGEMENT DU PORTFOLIO</small>';
            document.body.appendChild(ecran);
            var chiffre = ecran.querySelector('span'), debut = null;
            var avance = function (t) {
                if (!debut) debut = t;
                var p = Math.min(1, (t - debut) / 900);
                chiffre.textContent = Math.round(p * 100);
                if (p < 1) requestAnimationFrame(avance);
                else setTimeout(function () { ecran.classList.add('fini'); setTimeout(function () { ecran.remove(); }, 600); }, 150);
            };
            requestAnimationFrame(avance);
        }
    }

    /* ---------- En-tête, menu plein écran et pied de page ---------- */
    var LIENS = [
        ['index.html', 'Accueil', 'accueil'],
        ['profil.html', 'Profil', 'profil'],
        ['bts-sio.html', 'BTS SIO', 'bts'],
        ['realisations.html', 'Réalisations', 'realisations'],
        ['veille.html', 'Veille technologique', 'veille'],
        ['contact.html', 'Contact', 'contact']
    ];
    var actif = page === 'realisation' ? 'realisations' : page;
    function courant(l) { return l[2] === actif ? ' aria-current="page"' : ''; }
    el('entete').innerHTML =
        '<a class="logo" href="index.html"><b>' + esc(initiales) + '</b>' + esc(nomComplet) + '</a>' +
        '<nav class="nav-haut" aria-label="Navigation principale"><ul>' + LIENS.map(function (l) {
            return '<li><a href="' + l[0] + '"' + courant(l) + '>' + l[1] + '</a></li>';
        }).join('') + '</ul></nav>' +
        '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-plein">Menu <i></i></button>';
    var plein = document.createElement('div');
    plein.className = 'menu-plein';
    plein.id = 'menu-plein';
    plein.innerHTML =
        '<button class="menu-btn menu-fermer" type="button">Fermer</button>' +
        '<nav aria-label="Menu"><ol>' + LIENS.map(function (l, i) {
            return '<li><a href="' + l[0] + '"' + courant(l) + '><small>' + deux(i + 1) + '</small>' + l[1] + '</a></li>';
        }).join('') + '</ol></nav>';
    document.body.appendChild(plein);
    var btnMenu = document.querySelector('#entete .menu-btn');
    function menu(ouvrir) {
        document.body.classList.toggle('menu-ouvert', ouvrir);
        btnMenu.setAttribute('aria-expanded', ouvrir);
        if (ouvrir) plein.querySelector('a').focus(); else btnMenu.focus();
    }
    btnMenu.addEventListener('click', function () { menu(true); });
    plein.querySelector('.menu-fermer').addEventListener('click', function () { menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-ouvert')) menu(false); });

    el('pied').innerHTML =
        '<p>© ' + new Date().getFullYear() + ' ' + esc(nomComplet) + ' // BTS SIO ' + esc(id.option) + '</p>' +
        '<p>' + (id.linkedin ? '<a href="' + esc(id.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' : '') +
        (id.github ? '<a href="' + esc(id.github) + '" target="_blank" rel="noopener">GitHub</a>' : '') +
        '<a href="contact.html">Contact</a></p>';

    var titres = { accueil: 'Portfolio', profil: 'Profil', bts: 'BTS SIO', realisations: 'Réalisations', veille: 'Veille technologique', contact: 'Contact' };
    if (titres[page]) document.title = titres[page] + ' | ' + nomComplet;

    var main = el('contenu');
    function entete(etiquette, titre, sousTitre) {
        return '<header class="page-titre"><span class="etiquette">' + etiquette + '</span><h1>' + esc(titre) + '</h1>' +
            (sousTitre ? '<p>' + esc(sousTitre) + '</p>' : '') + '</header>';
    }

    /* Visuel automatique d'une réalisation (si aucune image n'est fournie) */
    function visuel(r, i) {
        if (aImage(r)) return '<img src="' + esc(r.image) + '" alt="" loading="lazy">';
        return '<div class="visuel-auto" aria-hidden="true"><pre><b>$</b> cat ' + esc(r.id) + '.md\n' +
            r.technos.slice(0, 4).map(function (t) { return '  - ' + esc(t); }).join('\n') + '</pre>' +
            '<span class="gros">' + deux(i + 1) + '</span></div>';
    }

    function carteVitrine(r, i, total) {
        return '<a class="carte-vitrine apparait" href="' + lienReal(r) + '">' +
            '<div class="visuel">' + visuel(r, i) + '</div>' +
            '<div class="texte"><span class="etiquette">' + deux(i + 1) + ' / ' + deux(total) + ' — ' + esc((CATEGORIES[r.categorie] || {}).filtre || '') + '</span>' +
            '<h3>' + esc(r.titre) + '</h3><p>' + esc(r.resume) + '</p>' + puces(r.technos.slice(0, 4)) +
            '<span class="voir">Voir la réalisation →</span></div></a>';
    }

    function competencesCartes() {
        return '<div class="competences">' + NUMS.map(function (n) {
            return '<div class="competence apparait' + (compte[n] ? '' : ' vide') + '">' +
                '<span class="num">C' + n + ' //</span><h3>' + esc(COMPETENCES[n].long) + '</h3>' +
                '<span class="total">' + compte[n] + '<small>' + (compte[n] ? 'réalisation' + (compte[n] > 1 ? 's' : '') : 'à couvrir') + '</small></span></div>';
        }).join('') + '</div>';
    }

    /* ---------- Terminal de l'accueil ---------- */
    function terminal() {
        return '<div class="terminal apparait"><div class="terminal-barre"><i></i><i></i><i></i><span>portfolio://' + esc(pseudo) + '</span></div>' +
            '<div class="terminal-sortie" id="sortie" aria-live="polite"></div>' +
            '<div class="raccourcis">' + ['aide', 'profil', 'competences', 'realisations', 'veille', 'contact'].map(function (c) {
                return '<button type="button" data-cmd="' + c + '">/' + c + '</button>';
            }).join('') + '</div>' +
            '<form class="terminal-saisie" id="saisie"><label for="cmd">$</label>' +
            '<input id="cmd" autocomplete="off" spellcheck="false" placeholder="tape une commande, par exemple /aide" aria-label="Commande du terminal"></form></div>';
    }
    function activerTerminal() {
        var sortie = el('sortie'), champ = el('cmd');
        function ecrire(html, classe) { var p = document.createElement('p'); if (classe) p.className = classe; p.innerHTML = html; sortie.appendChild(p); sortie.scrollTop = sortie.scrollHeight; }
        var CMDS = {
            aide: function () {
                ecrire('Commandes : /profil  /competences  /realisations  /veille  /contact  /effacer');
            },
            profil: function () {
                ecrire(esc(nomComplet) + ' — BTS SIO ' + esc(id.option) + ', ' + esc(id.annee) + ' ' + esc(id.statut));
                ecrire(esc(id.ecole) + '\n' + esc(id.accroche));
                ecrire('→ <a href="profil.html">ouvrir la page Profil</a>');
            },
            competences: function () {
                NUMS.forEach(function (n) {
                    ecrire('[' + (compte[n] ? 'ok' : '!!') + '] C' + n + ' ' + esc(COMPETENCES[n].court) + ' : ' + compte[n] + ' réalisation' + (compte[n] > 1 ? 's' : ''));
                });
            },
            realisations: function () {
                D.realisations.forEach(function (r, i) { ecrire(deux(i + 1) + '  <a href="' + lienReal(r) + '">' + esc(r.titre) + '</a>'); });
            },
            veille: function () {
                ecrire('Sujet : ' + esc(D.veille.sujet));
                ecrire('Outils : ' + esc(D.veille.outils.map(function (o) { return o.nom; }).join(', ')));
                ecrire('→ <a href="veille.html">ouvrir la veille technologique</a>');
            },
            contact: function () {
                ecrire('Mail : <a href="mailto:' + esc(id.email) + '">' + esc(id.email) + '</a>');
                if (id.linkedin) ecrire('LinkedIn : <a href="' + esc(id.linkedin) + '" target="_blank" rel="noopener">profil</a>');
            },
            effacer: function () { sortie.innerHTML = ''; }
        };
        function lancer(texte) {
            var c = texte.trim().toLowerCase().replace(/^\//, '').replace('compétences', 'competences').replace('réalisations', 'realisations');
            if (!c) return;
            ecrire(esc('/' + c), 'cmd');
            if (CMDS[c]) CMDS[c]();
            else ecrire('Commande inconnue. Tape /aide pour voir la liste.');
        }
        ecrire('Bienvenue sur le portfolio de ' + esc(nomComplet) + '.');
        ecrire('Tape /aide ou clique sur une commande ci-dessous.');
        el('saisie').addEventListener('submit', function (e) { e.preventDefault(); lancer(champ.value); champ.value = ''; });
        document.querySelector('.raccourcis').addEventListener('click', function (e) {
            var b = e.target.closest('button');
            if (b) lancer(b.dataset.cmd);
        });
    }

    /* ---------- Pages ---------- */
    function accueil() {
        var technos = [];
        D.realisations.forEach(function (r) { r.technos.forEach(function (t) { if (technos.indexOf(t) === -1) technos.push(t); }); });
        var piste = technos.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
        var vitrine = D.realisations.slice(0, 3);
        main.innerHTML =
            '<section class="hero">' +
            '<span class="etiquette">BTS SIO — option <b>' + esc(id.option) + '</b></span>' +
            '<h1><span>' + esc(id.prenom) + '</span><span class="contour">' + esc(id.nom) + '</span><span class="metier">' + esc(O.metier) + '</span></h1>' +
            '<p class="intro">' + esc(id.accroche) + '</p>' +
            '<div class="actions"><a class="btn" href="realisations.html">Voir mes réalisations</a>' +
            '<a class="btn secondaire" href="' + esc(D.tableauSynthese) + '" target="_blank" rel="noopener">Tableau de synthèse (PDF)</a></div>' +
            '<dl class="infos-hero">' +
            '<div><dt>École</dt><dd>' + esc(id.ecole) + '</dd></div>' +
            '<div><dt>Situation</dt><dd>' + esc(id.annee) + ' ' + esc(id.statut) + '</dd></div>' +
            '<div><dt>Points forts</dt><dd>' + esc(id.pointsForts.join(' · ')) + '</dd></div></dl>' +
            '</section>' +
            (technos.length ? '<div class="bandeau" aria-hidden="true"><div class="bandeau-piste">' + piste + piste + '</div></div>' : '') +
            '<section><span class="etiquette"><b>01</b> / Commandes</span><h2>Explore mon parcours</h2>' + terminal() + '</section>' +
            '<section><div class="entete-section"><div><span class="etiquette"><b>02</b> / Épreuve E5</span><h2>Les 6 compétences</h2></div>' +
            '<a href="realisations.html">Voir le tableau complet →</a></div>' + competencesCartes() + '</section>' +
            '<section><div class="entete-section"><div><span class="etiquette"><b>03</b> / Sélection</span><h2>Réalisations</h2></div>' +
            '<a href="realisations.html">Toutes les réalisations (' + D.realisations.length + ') →</a></div>' +
            '<div class="vitrine">' + vitrine.map(function (r, i) { return carteVitrine(r, i, vitrine.length); }).join('') + '</div></section>';
        activerTerminal();
    }

    function profil() {
        var P = D.profil;
        var lignes = P.parcours.map(function (x) { return { t: 'edu', x: x }; }).concat(P.experiences.map(function (x) { return { t: 'pro', x: x }; }));
        main.innerHTML =
            entete('<b>01</b> / À propos', 'Profil', id.accroche) +
            '<section class="presentation"><div class="portrait-cadre"><img src="' + esc(id.photo) + '" alt="Photo de ' + esc(nomComplet) + '"><span>BTS SIO ' + esc(id.option) + '</span></div>' +
            '<div><span class="etiquette">// Qui suis-je ?</span>' + P.presentation.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
            '<div class="actions"><a class="btn" href="' + esc(id.cv) + '" target="_blank" rel="noopener">Télécharger mon CV (PDF)</a></div></div></section>' +
            '<section><span class="etiquette"><b>02</b> / Parcours</span><h2>Formation et expériences</h2><ol class="frise">' + lignes.map(function (l) {
                var x = l.x;
                return '<li class="apparait"><span class="quand">' + esc(x.periode) + '</span><div>' +
                    '<span class="type ' + l.t + '">' + (l.t === 'pro' ? 'PRO' : 'FORMATION') + '</span>' +
                    '<strong>' + esc(x.titre) + '</strong><span class="ou">' + esc(x.lieu) + '</span>' +
                    (x.missions ? '<p>' + esc(x.missions) + '</p>' : '') + '</div></li>';
            }).join('') + '</ol></section>' +
            (P.certifications.length ? '<section><span class="etiquette"><b>03</b> / Preuves</span><h2>Certifications et attestations</h2><div class="docs">' + P.certifications.map(function (c) {
                return lienDoc({ titre: c.titre, fichier: c.fichier });
            }).join('') + '</div></section>' : '');
    }

    function bts() {
        main.innerHTML =
            entete('<b>01</b> / La formation', 'BTS SIO', 'Services informatiques aux organisations') +
            '<section class="deux-col">' +
            '<div class="panneau apparait"><span class="etiquette">// Le diplôme</span><h2>La formation</h2>' +
            '<p>Le BTS SIO est une formation en deux ans qui prépare aux métiers de l\'informatique en entreprise. Après une première partie commune, on choisit une option : SISR (infrastructures et réseaux) ou SLAM (développement d\'applications).</p>' +
            '<p>Les épreuves professionnelles évaluent la mise à disposition de services informatiques (E5, avec ce portfolio), la pratique de l\'option (E6) et la cybersécurité (E7).</p></div>' +
            '<div class="panneau apparait"><span class="etiquette">// Mon option</span><h2>' + esc(id.option) + '</h2><p class="discret">' + esc(O.nom) + '</p><p>' + esc(O.texte) + '</p>' +
            '<span class="etiquette">// Exemples de métiers</span>' + puces(O.metiers) + '</div></section>' +
            '<section><span class="etiquette"><b>02</b> / Épreuve E5</span><h2>Les 6 compétences évaluées</h2>' + competencesCartes() + '</section>';
    }

    function realisations() {
        var cats = Object.keys(CATEGORIES).filter(function (c) { return D.realisations.some(function (r) { return r.categorie === c; }); });
        main.innerHTML = entete('<b>01</b> / Projets', 'Réalisations', 'Ce que j\'ai réalisé pendant ma formation et en entreprise.') +
            '<section><div class="filtres" role="group" aria-label="Filtrer les réalisations">' +
            '<button type="button" data-cat="" aria-pressed="true">Toutes</button>' +
            cats.map(function (c) { return '<button type="button" data-cat="' + c + '" aria-pressed="false">' + CATEGORIES[c].filtre + '</button>'; }).join('') +
            '<span class="compteur" id="compteur" aria-live="polite"></span></div>' +
            '<ol class="liste-real" id="liste">' + D.realisations.map(function (r, i) {
                return '<li data-cat="' + esc(r.categorie) + '"><a href="' + lienReal(r) + '"><span class="n">' + deux(i + 1) + '</span>' +
                    '<div><h3>' + esc(r.titre) + '</h3><p>' + esc(r.resume) + '</p></div>' +
                    '<span class="cat">' + esc((CATEGORIES[r.categorie] || {}).filtre || '') + '</span></a></li>';
            }).join('') + '</ol></section>' +
            '<section><div class="entete-section"><div><span class="etiquette"><b>02</b> / Synthèse</span><h2>Tableau des compétences</h2></div>' +
            '<a class="btn secondaire" href="' + esc(D.tableauSynthese) + '" target="_blank" rel="noopener">Tableau de synthèse officiel (PDF)</a></div>' +
            '<div class="panneau defile">' + matrice() + '</div></section>';
        var compteur = el('compteur');
        function maj() {
            var n = main.querySelectorAll('#liste li:not([hidden])').length;
            compteur.textContent = n + ' réalisation' + (n > 1 ? 's' : '') + ' affichée' + (n > 1 ? 's' : '');
        }
        maj();
        main.querySelector('.filtres').addEventListener('click', function (e) {
            var b = e.target.closest('button');
            if (!b) return;
            this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
            main.querySelectorAll('#liste li').forEach(function (li) { li.hidden = !!b.dataset.cat && li.dataset.cat !== b.dataset.cat; });
            maj();
        });
    }

    /* Tableau réalisations × compétences, calculé automatiquement */
    function matrice() {
        return '<table class="matrice"><thead><tr><th scope="col">Réalisation</th>' + NUMS.map(function (n) {
            return '<th scope="col" title="' + esc(COMPETENCES[n].long) + '">' + esc(COMPETENCES[n].court) + '</th>';
        }).join('') + '</tr></thead><tbody>' + D.realisations.map(function (r) {
            return '<tr><td><a href="' + lienReal(r) + '">' + esc(r.titre) + '</a></td>' + NUMS.map(function (n) {
                var oui = r.competences.indexOf(n) !== -1;
                return '<td><div class="case' + (oui ? ' oui' : '') + '" role="img" aria-label="' + esc(COMPETENCES[n].court) + (oui ? ' : oui' : ' : non') + '"></div></td>';
            }).join('') + '</tr>';
        }).join('') + '</tbody><tfoot><tr><td>Total</td>' + NUMS.map(function (n) {
            return '<td class="' + (compte[n] === 0 ? 'manque' : '') + '">' + compte[n] + '</td>';
        }).join('') + '</tr></tfoot></table>';
    }

    function realisation() {
        var rid = new URLSearchParams(location.search).get('id');
        var i = -1;
        D.realisations.forEach(function (x, k) { if (x.id === rid) i = k; });
        var r = D.realisations[i];
        if (!r) {
            main.innerHTML = entete('// Erreur 404', 'Réalisation introuvable', 'Cette adresse ne correspond à aucune réalisation.') +
                '<p class="actions"><a class="btn" href="realisations.html">Voir toutes les réalisations</a></p>';
            return;
        }
        document.title = r.titre + ' | ' + nomComplet;
        main.innerHTML =
            '<a class="retour" href="realisations.html">← Toutes les réalisations</a>' +
            entete('<b>' + deux(i + 1) + '</b> / ' + esc((CATEGORIES[r.categorie] || {}).titre || ''), r.titre, r.resume) +
            '<div class="banniere">' + visuel(r, i) + '</div>' +
            '<div class="fiche"><div>' +
            '<section><span class="etiquette">// Le besoin</span><h2>Contexte</h2><p>' + esc(r.contexte) + '</p></section>' +
            '<section><span class="etiquette">// Ma démarche</span><h2>Ce que j\'ai fait</h2><ol class="etapes">' + r.etapes.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ol></section>' +
            (r.tests && r.tests.length ? '<section><span class="etiquette">// La preuve</span><h2>Tests</h2><div class="panneau defile"><table class="simple"><thead><tr><th scope="col">Test</th><th scope="col">Résultat attendu</th><th scope="col">Résultat obtenu</th></tr></thead><tbody>' +
                r.tests.map(function (t) { return '<tr><td>' + esc(t.test) + '</td><td>' + esc(t.attendu) + '</td><td class="statut">' + esc(t.obtenu) + '</td></tr>'; }).join('') + '</tbody></table></div></section>' : '') +
            '<section><span class="etiquette">// Ce que j\'en retiens</span><h2>Bilan</h2><p>' + esc(r.bilan) + '</p></section>' +
            (r.documents.length ? '<section><span class="etiquette">// Documents</span><h2>Livrables</h2><div class="docs">' + r.documents.map(lienDoc).join('') + '</div></section>' : '') +
            '</div>' +
            '<aside class="infos panneau"><dl>' +
            '<div><dt>Période</dt><dd>' + esc(r.periode) + '</dd></div>' +
            '<div><dt>Modalité</dt><dd>' + esc(r.modalite) + '</dd></div>' +
            '<div><dt>Compétences E5</dt><dd>' + r.competences.map(function (c) { return esc(COMPETENCES[c] ? COMPETENCES[c].court : c); }).join('<br>') + '</dd></div>' +
            '<div><dt>Environnement technique</dt><dd>' + puces(r.technos) + '</dd></div>' +
            '</dl></aside></div>';
    }

    function veille() {
        var V = D.veille;
        main.innerHTML =
            entete('<b>01</b> / Veille', 'Veille technologique', 'Comment je me tiens à jour.') +
            '<section class="veille-cartes">' +
            '<div class="panneau apparait"><span class="etiquette">// Mon sujet</span><p class="sujet">' + esc(V.sujet) + '</p><p>' + esc(V.pourquoi) + '</p></div>' +
            '<div class="panneau apparait"><span class="etiquette">// Mes outils</span><ul class="outils">' + V.outils.map(function (o) {
                return '<li><strong>' + esc(o.nom) + '</strong><p>' + esc(o.usage) + '</p></li>';
            }).join('') + '</ul></div></section>' +
            '<section class="panneau apparait" style="margin-top:20px"><span class="etiquette">// Ma méthode</span><p>' + esc(V.methode) + '</p>' +
            (V.synthese ? '<div class="actions"><a class="btn" href="' + esc(V.synthese) + '" target="_blank" rel="noopener">Lire ma synthèse (PDF)</a></div>' : '') + '</section>' +
            '<section><span class="etiquette"><b>02</b> / Sources</span><h2>Mes sources récentes</h2><div>' + V.articles.map(function (a) {
                return '<article class="article apparait"><time>' + esc(a.date) + '</time><div><h3><a href="' + esc(a.lien) + '" target="_blank" rel="noopener">' + esc(a.titre) + '</a></h3>' +
                    '<p class="source">' + esc(a.source) + '</p><p>' + esc(a.resume) + '</p></div></article>';
            }).join('') + '</div></section>';
    }

    function contact() {
        main.innerHTML =
            '<header class="page-titre"><span class="etiquette"><b>01</b> / Contact</span><h1 class="contact-titre">Restons<br><span>en contact</span></h1>' +
            '<p>Une question sur mon parcours ou mes réalisations ? Écris-moi.</p></header>' +
            '<section class="deux-col">' +
            '<form id="form-contact" class="form panneau">' +
            '<label for="c-nom">Nom complet</label><input id="c-nom" required autocomplete="name">' +
            '<label for="c-mail">Adresse e-mail</label><input id="c-mail" type="email" required autocomplete="email">' +
            '<label for="c-msg">Message</label><textarea id="c-msg" rows="6" required></textarea>' +
            '<button class="btn" type="submit">Écrire le message</button>' +
            '<p class="discret petit" style="margin:10px 0 0">Le bouton ouvre ta messagerie avec le message déjà rempli.</p></form>' +
            '<div class="liens-contact">' +
            lienDoc({ titre: id.email, fichier: 'mailto:' + id.email }) +
            (id.linkedin ? lienDoc({ titre: 'Profil LinkedIn', fichier: id.linkedin }) : '') +
            (id.github ? lienDoc({ titre: 'Mes projets sur GitHub', fichier: id.github }) : '') +
            lienDoc({ titre: 'Mon CV (PDF)', fichier: id.cv }) +
            '</div></section>';
        /* Aucun webhook ni aucune clé ici : un site public est lisible par tout le monde. */
        el('form-contact').addEventListener('submit', function (e) {
            e.preventDefault();
            var nom = el('c-nom').value.trim(), mail = el('c-mail').value.trim(), msg = el('c-msg').value.trim();
            location.href = 'mailto:' + id.email + '?subject=' + encodeURIComponent('Contact portfolio - ' + nom) +
                '&body=' + encodeURIComponent('Nom : ' + nom + '\nE-mail : ' + mail + '\n\n' + msg);
        });
    }

    var PAGES = { accueil: accueil, profil: profil, bts: bts, realisations: realisations, realisation: realisation, veille: veille, contact: contact };
    if (PAGES[page]) PAGES[page]();

    /* Apparition douce des blocs au défilement */
    var blocs = document.querySelectorAll('.apparait');
    if (reduit || !('IntersectionObserver' in window)) {
        blocs.forEach(function (b) { b.classList.add('vu'); });
    } else {
        var obs = new IntersectionObserver(function (entrees) {
            entrees.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); obs.unobserve(e.target); } });
        }, { threshold: 0.12 });
        blocs.forEach(function (b) { obs.observe(b); });
    }
})();
