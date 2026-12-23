/* Ana Finance — animations des pages publiques, sans dépendance.
   Idées reprises de bibliothèques React (affectUI, Kobra, libraries.dev, transitions.dev, Bencho), réécrites ici en
   JavaScript natif :
     1. la file de validation de l'accueil (.ana-vq) vit : une ligne arrive en analyse, puis une proposition est validée ;
     2. les blocs des sections apparaissent au défilement (classe .ana-reveal) ;
     3. les chiffres marqués data-ana-compte comptent jusqu'à leur valeur quand ils entrent à l'écran.
   Rien ne s'anime si le visiteur demande de réduire les animations, ni dans l'aperçu de l'administration (iframe). */
(function () {
  'use strict';

  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dansApercu = window.self !== window.top;
  if (reduit || dansApercu || !('IntersectionObserver' in window)) return;

  /* ---------- 1. Maquette de l'application (accueil, écran « Agents IA ») ---------- */
  // src : index de l'agent de la carte « Lancer un agent » qui produit la ligne (son bouton tourne pendant l'analyse).
  var ARRIVEES = [
    { src: 0, n: 'alerte', en: 'Contrôle FEC vérifie le fichier importé', t: 'Écriture déséquilibrée dans le journal des achats', m: 'Contrôle FEC · Durand Paysages', a: '1\u00a0250,00\u00a0€', l: 'Anomalie' },
    { n: 'propose', en: "L'agent lettrage analyse le relevé", t: 'Lettrage\u00a0: facture F-2431 et prélèvement', m: 'Agent lettrage · Maison Garnier', a: '642,50\u00a0€', l: 'Propose' },
    { src: 1, n: 'alerte', en: 'Audit data teste les écritures', t: 'Facture F-2388 enregistrée deux fois', m: 'Audit data · Durand Paysages', a: '2\u00a0150,00\u00a0€', l: 'Anomalie' },
    { n: 'seul', en: "L'agent contrôle des écritures analyse", t: 'Imputation en honoraires (6226)', m: 'Agent contrôle des écritures · Opale Conseil', a: '1\u00a0800,00\u00a0€', l: 'Fait seul' },
    { src: 1, n: 'alerte', en: 'Audit data teste les écritures', t: 'Pièce absente pour un achat de matériel', m: 'Audit data · Durand Paysages', a: '980,00\u00a0€', l: 'Anomalie' },
    { n: 'propose', en: "L'agent TVA analyse la note de frais", t: 'TVA déductible sur une note de frais', m: 'Agent TVA · Atelier Nord', a: '74,20\u00a0€', l: 'Propose' }
  ];

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function fileDeValidation(racine) {
    var lignes = racine.querySelector('.ana-vq-lignes');
    var compte = racine.querySelector('.ana-vq-compte');
    if (!lignes) return;
    var suivant = 0, etape = 0, minuteur = null, visible = false;

    function majCompte() {
      if (!compte) return;
      var n = lignes.querySelectorAll('.ana-vq-ligne[data-niveau="propose"]:not(.is-valide), .ana-vq-ligne[data-niveau="alerte"]:not(.is-valide)').length;
      if (String(n) === compte.textContent) return;
      compte.textContent = String(n);
      compte.classList.remove('is-bond');
      void compte.offsetWidth;
      compte.classList.add('is-bond');
    }

    function arrivee() {
      var d = ARRIVEES[suivant++ % ARRIVEES.length];
      var l = el('div', 'ana-vq-ligne is-entree is-analyse');
      l.setAttribute('data-niveau', d.n);
      var txt = el('span', 'ana-vq-txt');
      var b = el('b', null, d.en);
      var carte = d.src != null ? racine.querySelector('.ana-app-agent[data-agent="' + d.src + '"]') : null;
      if (carte) { carte.classList.add('is-lance'); carte.querySelector('.ana-app-lancer').textContent = 'En cours'; }
      var pts = el('span', 'ana-vq-points');
      pts.appendChild(el('i')); pts.appendChild(el('i')); pts.appendChild(el('i'));
      b.appendChild(pts);
      txt.appendChild(b);
      txt.appendChild(el('span', 'ana-vq-reflet'));
      var montant = el('span', 'ana-vq-montant', '');
      var niv = el('span', 'ana-vq-niv', 'Analyse');
      l.appendChild(el('span', 'ana-vq-case'));
      l.appendChild(txt); l.appendChild(montant); l.appendChild(niv);
      lignes.insertBefore(l, lignes.firstChild);
      requestAnimationFrame(function () { requestAnimationFrame(function () { l.classList.remove('is-entree'); }); });
      setTimeout(function () {
        txt.textContent = '';
        txt.appendChild(el('b', null, d.t));
        txt.appendChild(el('small', null, d.m));
        montant.textContent = d.a;
        niv.textContent = d.l;
        l.classList.remove('is-analyse');
        l.classList.add('is-revele');
        if (carte) { carte.classList.remove('is-lance'); carte.querySelector('.ana-app-lancer').textContent = 'Lancer'; }
        majCompte();
        // Une ligne en trop sort par le bas, sans animation : elle est hors de la fenêtre.
        var toutes = lignes.querySelectorAll('.ana-vq-ligne');
        if (toutes.length > 12) toutes[toutes.length - 1].remove();
      }, 1700);
    }

    function validation() {
      var candidates = lignes.querySelectorAll('.ana-vq-ligne[data-niveau="propose"]:not(.is-valide):not(.is-analyse), .ana-vq-ligne[data-niveau="alerte"]:not(.is-valide):not(.is-analyse)');
      var l = candidates[candidates.length > 1 ? 1 : 0];
      if (!l) return;
      l.classList.add('is-valide');
      var niv = l.querySelector('.ana-vq-niv');
      if (niv) niv.textContent = l.getAttribute('data-niveau') === 'alerte' ? 'Traitée' : 'Validé';
      majCompte();
      setTimeout(function () { l.classList.add('is-sortie'); }, 1100);
      setTimeout(function () { l.remove(); }, 1700);
    }

    function tour() {
      if (!visible || document.hidden) { minuteur = null; return; }
      (etape++ % 2 === 0 ? arrivee : validation)();
      minuteur = setTimeout(tour, 2600);
    }

    new IntersectionObserver(function (entrees) {
      visible = entrees[0].isIntersecting;
      if (visible && !minuteur) minuteur = setTimeout(tour, 900);
    }, { threshold: 0.25 }).observe(racine);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && visible && !minuteur) minuteur = setTimeout(tour, 600);
    });
  }

  /* ---------- 2. Apparition au défilement ---------- */
  function apparitions() {
    var cibles = document.querySelectorAll('main section[data-cms-section] > *, body > section[data-cms-section] > *');
    var liste = [];
    for (var i = 0; i < cibles.length; i++) {
      var c = cibles[i];
      var section = c.parentElement;
      // Le premier écran reste tel quel : il est déjà visible au chargement.
      if (section === section.parentElement.querySelector('section[data-cms-section]')) continue;
      if (c.tagName === 'SCRIPT' || c.tagName === 'STYLE') continue;
      liste.push(c);
    }
    if (!liste.length) return;
    document.documentElement.classList.add('ana-motion');
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          e.target.classList.add('is-vu');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    liste.forEach(function (c) { c.classList.add('ana-reveal'); io.observe(c); });
    // Ancre ou impression : tout afficher sans attendre.
    window.addEventListener('beforeprint', function () { liste.forEach(function (c) { c.classList.add('is-vu'); }); });
  }

  /* ---------- 3. Compteurs ---------- */
  function compteurs() {
    var nums = document.querySelectorAll('[data-ana-compte]');
    if (!nums.length) return;
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var cible = parseInt(e.target.textContent, 10);
        if (!(cible > 0) || String(cible) !== e.target.textContent.trim()) return;
        var debut = null, duree = 900;
        function pas(t) {
          if (debut === null) debut = t;
          var p = Math.min(1, (t - debut) / duree);
          e.target.textContent = String(Math.round(cible * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(pas);
        }
        requestAnimationFrame(pas);
      });
    }, { threshold: 0.6 });
    for (var i = 0; i < nums.length; i++) io.observe(nums[i]);
  }

  function demarrer() {
    var vq = document.querySelectorAll('.ana-vq');
    for (var i = 0; i < vq.length; i++) {
      // Si une capture a été déposée depuis l'administration, elle recouvre la maquette : inutile de l'animer.
      var capture = vq[i].parentElement && vq[i].parentElement.querySelector('.ana-scene-capture img');
      if (!capture) fileDeValidation(vq[i]);
    }
    apparitions();
    compteurs();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
