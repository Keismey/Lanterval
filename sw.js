/* Lanterval · service worker : le jeu marche hors ligne.
   Premier chargement léger : seul BASE (code, textes, polices, écran titre, musique du titre) est téléchargé à l'installation ;
   le reste (images, musiques) se met en cache quand le jeu s'en sert, et petit à petit pendant qu'on joue (message « remplir »).
   Chaque fichier est rangé avec son empreinte : une mise à jour ne retélécharge que les fichiers qui ont changé.
   La page passe par le réseau d'abord (mises à jour) ; tout le reste vient du cache.
   VERSION, FICHIERS ([chemin, empreinte]) et BASE sont réécrits par outils/construire.js à chaque publication. */
var VERSION = '1.0.2-0fbe5649';
var FICHIERS = [["./","f99af240"],["commun/ks-back.js","b8343c35"],["commun/ks-studio.js","3a1ce6fe"],["css/jeu.css","1557c916"],["donnees/acte1.js","b693bee6"],["donnees/acte2.js","666e7041"],["donnees/acte3.js","cfae27e0"],["donnees/acte4.js","72c77892"],["donnees/annexes.js","3e91718b"],["donnees/heros.js","6c7025c9"],["donnees/images.js","642cbf36"],["donnees/monde.js","bdfaa8b4"],["donnees/monstres.js","8ca86cf3"],["donnees/musiques.js","e7d11b08"],["donnees/objets.js","a010c74c"],["donnees/personnages.js","e709b001"],["icon-192.png","8459efc5"],["img/studio/keismey-studio.webp","4303390d"],["img/titre/brume.webp","a7ee7abb"],["img/titre/paix.webp","0e7614b9"],["manifest.webmanifest","7ae7fe8a"],["moteur/anims.js","0a38318f"],["moteur/base.js","53c519e5"],["moteur/carte.js","114b81b6"],["moteur/combat.js","cfb670cb"],["moteur/debug.js","4c576027"],["moteur/effets.js","8e3fa464"],["moteur/etat.js","5888d7e3"],["moteur/finitions.js","e7c3c5e5"],["moteur/interface.js","119586e2"],["moteur/jeu.js","5f18fb2c"],["moteur/maj.js","a30e6741"],["moteur/menus.js","101f16f7"],["moteur/provisoire.js","09a0784b"],["moteur/recit.js","a21311d1"],["moteur/scene.js","b948a8b1"],["moteur/son.js","118eb42a"],["moteur/textes.js","09e75f8a"],["moteur/trailer.js","87f5122e"],["moteur/union.js","ea5dbed7"],["moteur/verrou.js","c5fc70e4"],["moteur/village.js","7f5ea3ac"],["moteur/zone.js","b76270f2"],["polices/cinzel-600.woff2","f013ac32"],["polices/cinzel-700.woff2","e30aae05"],["polices/figtree-400.woff2","6f0c09ba"],["polices/figtree-500.woff2","f9c9da3b"],["polices/figtree-600.woff2","cdc20e28"],["polices/figtree-700.woff2","32c1002f"],["textes/en/acte1.txt","3f1d1b1c"],["textes/en/acte2.txt","b0dd9734"],["textes/en/acte3.txt","c9971e3b"],["textes/en/acte4.txt","047c6d3d"],["textes/en/annexes.txt","4bdca942"],["textes/en/interface.txt","5a27b6b7"],["textes/en/lieux.txt","efe2a007"],["textes/en/noms.txt","2d7fa108"],["textes/en/personnages.txt","fdb8bda7"],["textes/fr/acte1.txt","07df29cd"],["textes/fr/acte2.txt","20c06c30"],["textes/fr/acte3.txt","a06b3af7"],["textes/fr/acte4.txt","04c044a6"],["textes/fr/annexes.txt","cb64d336"],["textes/fr/interface.txt","68b4b96c"],["textes/fr/lieux.txt","2b4dfbde"],["textes/fr/noms.txt","8af2043a"],["textes/fr/personnages.txt","b072d252"],["son/theme.m4a","45e9585f"],["icon-512.png","1f27ab78"],["icon-maskable.png","3f3fa852"],["img/affiche.jpg","a7808329"],["img/decors/aerie.webp","5eefc35d"],["img/decors/carriere-libre.webp","525ce2db"],["img/decors/carriere.webp","8f124f9a"],["img/decors/carte-cendre.webp","4b8ee5f9"],["img/decors/carte-cote.webp","03e4324d"],["img/decors/carte-vents.webp","eaa00d02"],["img/decors/carte.webp","425c1d1d"],["img/decors/champs.webp","81624862"],["img/decors/col-vide.webp","0c86ec33"],["img/decors/col.webp","9f4ab95f"],["img/decors/epave.webp","daa07e65"],["img/decors/escalier-ouvert.webp","c93fd303"],["img/decors/escalier-sommet.webp","3695b293"],["img/decors/escalier.webp","91b3266c"],["img/decors/foret-calme.webp","45b1a19c"],["img/decors/foret.webp","96a72aaa"],["img/decors/forgecendre-libre.webp","6408b718"],["img/decors/forgecendre.webp","fa77a934"],["img/decors/grotte-sombre.webp","6d87d5fb"],["img/decors/grotte.webp","6ae4b073"],["img/decors/lanternes-allume.webp","65f73472"],["img/decors/lanternes.webp","8aded609"],["img/decors/lanterval.webp","ce721dff"],["img/decors/marais.webp","4795c7a7"],["img/decors/mines-libre.webp","f3052dcf"],["img/decors/mines.webp","339b8c79"],["img/decors/phare-libre.webp","3e823acf"],["img/decors/phare.webp","cb939412"],["img/decors/pic.webp","e35cdb97"],["img/decors/pont.webp","f0461d69"],["img/decors/ruines.webp","fd8b4d83"],["img/decors/salvent-libre.webp","5b72c254"],["img/decors/salvent.webp","61f88e71"],["img/decors/volcan.webp","26980be1"],["img/heros/kael-portrait.webp","c89d39f3"],["img/heros/kael.webp","bdc29739"],["img/heros/mira-portrait.webp","8136078e"],["img/heros/mira.webp","df886acd"],["img/heros/nev-portrait.webp","72be16d8"],["img/heros/nev.webp","ce09f6f5"],["img/heros/sol-portrait.webp","093eefed"],["img/heros/sol.webp","747cbbed"],["img/pnj/agathe.webp","92ff7a9e"],["img/pnj/aldric.webp","b9a55744"],["img/pnj/aubergiste.webp","668b7a0b"],["img/pnj/berthe.webp","5cc05608"],["img/pnj/bosco.webp","e12c0c9c"],["img/pnj/brann.webp","1e842f36"],["img/pnj/dorn.webp","8dd4f1a4"],["img/pnj/edda.webp","8f9a2134"],["img/pnj/erwan.webp","574c676c"],["img/pnj/fennel.webp","cbb46e04"],["img/pnj/garrick.webp","3dc4027a"],["img/pnj/gaspard.webp","bc44b004"],["img/pnj/goran.webp","b56d1d26"],["img/pnj/heraut.webp","e8b1dca8"],["img/pnj/hilde.webp","25849faf"],["img/pnj/ilse.webp","616261fd"],["img/pnj/joran.webp","3f9d2d02"],["img/pnj/liss.webp","e4041e8d"],["img/pnj/loic.webp","4a06c71d"],["img/pnj/maelle.webp","273e1d31"],["img/pnj/naia.webp","27ee1475"],["img/pnj/nell.webp","91700e63"],["img/pnj/orvan.webp","ac57c3dc"],["img/pnj/pell.webp","f0da1389"],["img/pnj/pia.webp","8f218303"],["img/pnj/rosal.webp","b2da7344"],["img/pnj/roxane.webp","1db0d563"],["img/pnj/sansnom.webp","c87b5be9"],["img/pnj/silhouette.webp","0ee24d2c"],["img/pnj/tavor.webp","72a36284"],["img/pnj/tilo.webp","72c1a054"],["img/pnj/tobi.webp","c4ac89fa"],["img/pnj/ulric.webp","9e4776ce"],["img/pnj/varen.webp","bc510b02"],["img/pnj/ysold.webp","0870855f"],["img/panoramas/aerie.webp","f7033024"],["img/panoramas/aldric.webp","9d6fd075"],["img/panoramas/berceuse.webp","66264853"],["img/panoramas/braise.webp","2e19b043"],["img/panoramas/cage-hilde.webp","73c7f3c4"],["img/panoramas/cage.webp","ce5ba906"],["img/panoramas/carnet.webp","6e9f88cf"],["img/panoramas/cerfvolant.webp","3da4eb5c"],["img/panoramas/chevre.webp","7cf99b74"],["img/panoramas/cristaux.webp","cd8ec126"],["img/panoramas/echo.webp","ef59a22e"],["img/panoramas/embuscade.webp","dbaa86e9"],["img/panoramas/epave.webp","d309ddde"],["img/panoramas/epee-aldric.webp","d15407d3"],["img/panoramas/epee.webp","0a2cd2f2"],["img/panoramas/epilogue-kael.webp","8411ed2f"],["img/panoramas/epilogue-mira.webp","c05e8815"],["img/panoramas/epilogue-nev.webp","eb3f7bbd"],["img/panoramas/epilogue-sol.webp","947b7be8"],["img/panoramas/escalier.webp","0a7cd86c"],["img/panoramas/fete-lanterne.webp","4cb03058"],["img/panoramas/feu.webp","5ecaceea"],["img/panoramas/fleur-nuit.webp","1a5d0b0d"],["img/panoramas/fleur.webp","38d59345"],["img/panoramas/forge.webp","8fdef8a6"],["img/panoramas/forgecendre.webp","d018162c"],["img/panoramas/forgeur.webp","145f9ff6"],["img/panoramas/fresques.webp","4ba400e1"],["img/panoramas/gardien.webp","4a726f66"],["img/panoramas/heraut.webp","5a668d40"],["img/panoramas/insigne.webp","42d2fd26"],["img/panoramas/lac-sol.webp","f82e7379"],["img/panoramas/lanterne-fin.webp","e9d73ff3"],["img/panoramas/larmes.webp","dfd756cb"],["img/panoramas/liss.webp","bcb28e77"],["img/panoramas/loup-alpha.webp","d0d0442e"],["img/panoramas/masque.webp","0b43e49b"],["img/panoramas/mere-abysses.webp","28615f8c"],["img/panoramas/mira-hilde.webp","c49af426"],["img/panoramas/mira-loups.webp","f40589e5"],["img/panoramas/naia.webp","e5dada07"],["img/panoramas/nev-champs.webp","c8cbd0f8"],["img/panoramas/nev-varen.webp","682356fd"],["img/panoramas/oeil.webp","2a947e11"],["img/panoramas/orvan.webp","b3da2b35"],["img/panoramas/ouverture.webp","bcce3aec"],["img/panoramas/pell-lettre.webp","2cd11b73"],["img/panoramas/phare.webp","f2d220a0"],["img/panoramas/pont.webp","42d982d0"],["img/panoramas/rosal.webp","4b61f7cd"],["img/panoramas/salvent.webp","781c4da1"],["img/panoramas/sansnom-col.webp","aaac85fd"],["img/panoramas/serpent.webp","82106b5f"],["img/panoramas/silhouettes.webp","86de0d4d"],["img/panoramas/tisseuse.webp","9e532e63"],["img/panoramas/toile-feu.webp","d8ac3c18"],["img/panoramas/tombe.webp","99a81e56"],["img/panoramas/ulric.webp","67d17d41"],["img/panoramas/vallee-claire.webp","4b2ee8c7"],["img/panoramas/varen-cratere.webp","8d339171"],["img/panoramas/veine.webp","df36b0de"],["img/panoramas/vision.webp","9b00991a"],["img/panoramas/vol-azur.webp","e4e895e3"],["img/panoramas/vouivre.webp","995c0253"],["img/panoramas/wyverne.webp","dfe70de7"],["img/panoramas/ysold-azur.webp","0b2adad9"],["img/panoramas/ysold.webp","94c156ec"],["img/monstres/alpha.webp","ba9884f2"],["img/monstres/anguille.webp","7c35cb47"],["img/monstres/araignee.webp","85a09d47"],["img/monstres/automate.webp","4097ba8f"],["img/monstres/belier.webp","4c612e12"],["img/monstres/bosco.webp","cd449eb1"],["img/monstres/brume.webp","ab223071"],["img/monstres/chauve.webp","23352d94"],["img/monstres/chien.webp","3160886f"],["img/monstres/cloporte.webp","5dbcecbe"],["img/monstres/crabe.webp","073dae7c"],["img/monstres/crapaud.webp","d5a7c853"],["img/monstres/esprit.webp","9818f7ce"],["img/monstres/follet.webp","7e36a5e7"],["img/monstres/forgeur.webp","9e13d704"],["img/monstres/gardien.webp","b28df593"],["img/monstres/gargouille.webp","d5d29b85"],["img/monstres/gelee.webp","dec5590e"],["img/monstres/givre.webp","d5092b63"],["img/monstres/golem.webp","bf5a1eed"],["img/monstres/griffon.webp","f4c2a40f"],["img/monstres/harpie.webp","4fade1e0"],["img/monstres/heraut.webp","fdaba2d3"],["img/monstres/larmee.webp","8fba5e08"],["img/monstres/larmef.webp","8acc65bc"],["img/monstres/larmet.webp","1ed1ffe0"],["img/monstres/larmev.webp","593057eb"],["img/monstres/lezard.webp","d7100061"],["img/monstres/loup.webp","832a854a"],["img/monstres/mere.webp","c5144155"],["img/monstres/noye.webp","9a832184"],["img/monstres/nueeoubli.webp","686e8ede"],["img/monstres/ombre.webp","08af682b"],["img/monstres/paupiere.webp","83af5489"],["img/monstres/pie.webp","7ff307d6"],["img/monstres/poisson.webp","3e9016d7"],["img/monstres/prieur.webp","7c80fa23"],["img/monstres/rapace.webp","cc9687ab"],["img/monstres/rocaile-vol.webp","d708e4fd"],["img/monstres/rocaile.webp","1460f5e6"],["img/monstres/salamandre.webp","948712ca"],["img/monstres/salreine.webp","e35ad0a4"],["img/monstres/sanglier.webp","1090dfeb"],["img/monstres/sangsue.webp","ebc8226f"],["img/monstres/sansnom.webp","231e5a3b"],["img/monstres/scarabee.webp","15954788"],["img/monstres/sentinelle.webp","5b9c5ff8"],["img/monstres/serpent.webp","24a3c0ad"],["img/monstres/soldat.webp","776c4201"],["img/monstres/spectre.webp","46997380"],["img/monstres/spore.webp","6e3b266c"],["img/monstres/statue.webp","fd9c8228"],["img/monstres/sylphe.webp","1f0ebffb"],["img/monstres/taupe.webp","23f7e16b"],["img/monstres/tellure.webp","0a62842e"],["img/monstres/tisseuse.webp","edc89926"],["img/monstres/varen.webp","fe0654c6"],["img/monstres/veilleur.webp","5a60c822"],["img/monstres/ver.webp","f3242259"],["img/monstres/vouivre.webp","3ac9fea5"],["img/monstres/wyverne.webp","6b06dd33"],["img/monstres/ysold.webp","47730aa5"],["son/aerie.m4a","be787973"],["son/boss.m4a","de338f71"],["son/brume.m4a","97e1b0d0"],["son/cendre.m4a","66a2cdeb"],["son/combat.m4a","34efbf29"],["son/cote.m4a","d55da8a4"],["son/emotion.m4a","18726b29"],["son/epilogue.m4a","39f5f093"],["son/escalier.m4a","b2af8835"],["son/final.m4a","f5ff3358"],["son/forgecendre.m4a","21fff0ac"],["son/lanterval.m4a","7157227f"],["son/menace.m4a","147bd011"],["son/salvent.m4a","45aec804"],["son/vallee.m4a","f04b4e6c"],["son/vents.m4a","d5dfe201"],["son/voyage.m4a","ba7a067b"]];
var BASE = ["./","commun/ks-back.js","commun/ks-studio.js","css/jeu.css","donnees/acte1.js","donnees/acte2.js","donnees/acte3.js","donnees/acte4.js","donnees/annexes.js","donnees/heros.js","donnees/images.js","donnees/monde.js","donnees/monstres.js","donnees/musiques.js","donnees/objets.js","donnees/personnages.js","icon-192.png","img/studio/keismey-studio.webp","img/titre/brume.webp","img/titre/paix.webp","manifest.webmanifest","moteur/anims.js","moteur/base.js","moteur/carte.js","moteur/combat.js","moteur/debug.js","moteur/effets.js","moteur/etat.js","moteur/finitions.js","moteur/interface.js","moteur/jeu.js","moteur/maj.js","moteur/menus.js","moteur/provisoire.js","moteur/recit.js","moteur/scene.js","moteur/son.js","moteur/textes.js","moteur/trailer.js","moteur/union.js","moteur/verrou.js","moteur/village.js","moteur/zone.js","polices/cinzel-600.woff2","polices/cinzel-700.woff2","polices/figtree-400.woff2","polices/figtree-500.woff2","polices/figtree-600.woff2","polices/figtree-700.woff2","textes/en/acte1.txt","textes/en/acte2.txt","textes/en/acte3.txt","textes/en/acte4.txt","textes/en/annexes.txt","textes/en/interface.txt","textes/en/lieux.txt","textes/en/noms.txt","textes/en/personnages.txt","textes/fr/acte1.txt","textes/fr/acte2.txt","textes/fr/acte3.txt","textes/fr/acte4.txt","textes/fr/annexes.txt","textes/fr/interface.txt","textes/fr/lieux.txt","textes/fr/noms.txt","textes/fr/personnages.txt","son/theme.m4a"];
var CACHE = 'lanterval-fichiers';
var EMP = {};
FICHIERS.forEach(function (f) { EMP[f[0]] = f[1]; });
var RACINE = new URL(self.registration.scope).pathname;

// adresse rangée dans le cache : le fichier et son empreinte
function cle(f) { return new URL((f === './' ? '' : f) + '?h=' + EMP[f], self.registration.scope).href; }
function chemin(url) { var p = url.pathname.indexOf(RACINE) === 0 ? url.pathname.slice(RACINE.length) : null; return p === '' || p === 'index.html' ? './' : p; }
// met un fichier en cache s'il n'y est pas déjà ; renvoie sa taille téléchargée (0 s'il y était)
function charger(c, f) {
  return c.match(cle(f)).then(function (hit) {
    if (hit) return 0;
    // cache: 'reload' : le fichier du serveur, pas la copie que le navigateur garde 10 minutes
    return fetch(new Request(f, { cache: 'reload' })).then(function (r) {
      if (!r.ok) throw new Error(f + ' ' + r.status);
      var n = +r.headers.get('content-length') || 200000;
      return c.put(cle(f), r).then(function () { return n; });
    });
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(BASE.map(function (f) { return charger(c, f); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  var gardes = {};
  FICHIERS.forEach(function (f) { gardes[cle(f[0])] = 1; });
  e.waitUntil(caches.keys().then(function (ks) {
    // anciens caches (un par version) et fichiers qui ont changé ou disparu
    return Promise.all(ks.filter(function (k) { return k.indexOf('lanterval-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return caches.open(CACHE); }).then(function (c) {
    return c.keys().then(function (reqs) { return Promise.all(reqs.filter(function (r) { return !gardes[r.url]; }).map(function (r) { return c.delete(r); })); });
  }).then(function () { return self.clients.claim(); }));
});

// la page demande de compléter le cache : quelques Mo à la fois, dans l'ordre de FICHIERS
self.addEventListener('message', function (e) {
  if (!e.data || e.data.remplir === undefined) return;
  var budget = e.data.remplir || 3000000;
  e.waitUntil(caches.open(CACHE).then(function (c) {
    var i = 0, pris = 0, reste = 0;
    function suivant() {
      if (i >= FICHIERS.length) return null;
      var f = FICHIERS[i++][0];
      if (pris >= budget) return c.match(cle(f)).then(function (hit) { if (!hit) reste++; return suivant(); });
      return charger(c, f).then(function (n) { pris += n; }, function () { reste++; }).then(suivant);
    }
    return Promise.resolve(suivant()).then(function () { if (e.source) e.source.postMessage({ reste: reste }); });
  }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  var f = chemin(url);
  if (req.mode === 'navigate') {
    // autre adresse du site : le réseau, et la page du jeu s'il manque (rien n'est gardé)
    if (f !== './') { e.respondWith(fetch(req).catch(function () { return caches.match(cle('./')); })); return; }
    // la page du jeu : le réseau d'abord (mises à jour) ; s'il manque ou traîne plus de 4 s, la copie gardée.
    // Une réponse arrivée après les 4 s remplace quand même la copie gardée (waitUntil garde le service worker en vie).
    var reseau = fetch(req), minuterie;
    e.waitUntil(reseau.then(function (r) {
      if (r.status === 200 && EMP['./']) { var copie = r.clone(); return caches.open(CACHE).then(function (c) { return c.put(cle('./'), copie); }); }
    }).catch(function () {}));
    e.respondWith(caches.match(cle('./')).then(function (hit) {
      if (!hit) return reseau;
      // une redirection (opaqueredirect) est suivie ; une erreur du serveur donne la copie gardée
      var r1 = reseau.then(function (r) { return r.ok || r.type === 'opaqueredirect' ? r : hit; }, function () { return hit; });
      var r2 = new Promise(function (res) { minuterie = setTimeout(function () { res(hit); }, 4000); });
      return Promise.race([r1, r2]).then(function (r) { clearTimeout(minuterie); return r; });
    }));
    return;
  }
  if (!f || !EMP[f]) return;   // fichier hors du jeu : le réseau, sans cache
  e.respondWith(caches.match(cle(f)).then(function (hit) {
    return hit || caches.open(CACHE).then(function (c) { return charger(c, f); }).then(function () { return caches.match(cle(f)); }).then(function (r) { return r || fetch(req); }, function () { return fetch(req); });
  }));
});
