/* Lanterval · la partie en cours : état, sauvegarde, options, progression, partie+. */

const CLE = 'lanterval-v1';             // sauvegarde de la partie (lue par le hub)
const CLE_SECOURS = CLE + '.bak';       // copie de secours, refaite à chaque passage au village
const CLE_OPTIONS = 'lanterval-options';
const FORMAT = 1;                       // numéro de format de la sauvegarde (voir migrer)

let S = null;      // la partie
let B = null;      // le combat en cours
let busy = false;  // une séquence (dialogue, combat, trajet) est en cours

/* ---------- Options (gardées même si la partie est effacée) ---------- */
const OPT = { lang: null, texte: 'normal', taille: 'normal', rapide: false, chrono: false, notes: '', musique: 7, bruitages: 7 };
function chargerOptions() { try { Object.assign(OPT, JSON.parse(localStorage.getItem(CLE_OPTIONS) || '{}')); } catch (e) {} }
function sauverOptions() { try { localStorage.setItem(CLE_OPTIONS, JSON.stringify(OPT)); } catch (e) {} }

/* ---------- Nouvelle partie ---------- */
function mkZ() { return { found: [], rnd: 0, streak: 0, visits: 0, m50: false, m100: false, rest: false }; }
function mkC(id) { const h = HEROS[id]; const c = { id, lvl: 1, xp: 0, hp: 0, pp: 0, job: h.classe, eq: { arme: h.arme, armure: h.armure || 'tunique', acc: null }, joined: false }; fullC(c); return c; }
function newState() {
  const s = { v: FORMAT, version: VERSION, gold: 40, inv: { herbe: 3, tonique: 1 }, bag: {}, imp: [],
    etapes: [], annexes: {}, f: {}, jobs: ['guerrier'], chars: {}, z: {}, loc: 'lanterval', screen: 'title',
    best: {}, codex: {}, vus: {}, auto: false, msg: '', plus: 0, fins: 0, auberge: 'lanterval', perso: {}, morceaux: {}, panos: {},
    st: { time: 0, fights: 0, qfights: 0, explores: 0, trav: 0, taps: 0, autoTurns: 0, log: [] } };
  for (const id of ORDRE_HEROS) s.chars[id] = mkC(id);
  for (const id in LIEUX) if (LIEUX[id].type === 'zone' && LIEUX[id].tresors) s.z[id] = mkZ();
  s.chars.kael.joined = true;
  return s;
}

/* ---------- Sauvegarde ---------- */
function save() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} }
function saveSecours() { try { localStorage.setItem(CLE_SECOURS, JSON.stringify(S)); } catch (e) {} }
function lire(cle) { try { const s = JSON.parse(localStorage.getItem(cle) || 'null'); return s && s.v ? s : null; } catch (e) { return null; } }
function loadSave() { const s = lire(CLE) || lire(CLE_SECOURS); return s ? migrer(s) : null; }
// Met une ancienne sauvegarde au format actuel. Chaque nouveau format ajoute son étape ici.
function migrer(s) {
  if (s.v > FORMAT) return s;
  for (const id in LIEUX) if (LIEUX[id].type === 'zone' && LIEUX[id].tresors && !s.z[id]) s.z[id] = mkZ();
  for (const id of ORDRE_HEROS) if (!s.chars[id]) s.chars[id] = mkC(id);
  if (!s.vus) s.vus = {};
  if (!s.auberge) s.auberge = 'lanterval';
  if (!s.perso) s.perso = {};
  if (!s.morceaux) s.morceaux = {};
  // 1.0.1 : galerie des panoramas ; une partie d'avant retrouve ceux qu'elle a vus grâce aux dialogues déjà lus
  if (!s.panos) s.panos = panoramasVusAvant(s.vus || {});
  // une arme réservée à un personnage (heros dans objets.js) retourne au sac si quelqu'un d'autre la porte
  for (const id in s.chars) for (const p of ['arme', 'armure', 'acc']) {
    const c = s.chars[id], e = c.eq && EQUIPEMENT[c.eq[p]];
    if (e && e.heros && e.heros !== id) { s.bag[c.eq[p]] = (s.bag[c.eq[p]] || 0) + 1; c.eq[p] = null; }
  }
  // 0.10.4 : l'Apprenti disparaît, Kael commence en Guerrier (une arme qu'il ne peut plus porter retourne au sac)
  if (s.jobs.includes('apprenti')) s.jobs = [...new Set(s.jobs.map(j => j === 'apprenti' ? 'guerrier' : j))];
  for (const id in s.chars) { const c = s.chars[id]; if (c.job === 'apprenti') { c.job = 'guerrier'; if (c.eq.arme && !CLASSES.guerrier.armes.includes(EQUIPEMENT[c.eq.arme].type)) { s.bag[c.eq.arme] = (s.bag[c.eq.arme] || 0) + 1; c.eq.arme = null; } } }
  s.v = FORMAT; s.version = VERSION;
  return s;
}
function effacerPartie() { try { localStorage.removeItem(CLE); localStorage.removeItem(CLE_SECOURS); } catch (e) {} }

/* ---------- Partie+ : on garde classes, niveaux, équipement et codex ---------- */
function partiePlus() {
  const old = S, s = newState();
  s.plus = (old.plus || 0) + 1; s.fins = old.fins || 0; s.finVue = old.finVue || 0;
  s.jobs = [...old.jobs]; s.best = old.best; s.codex = old.codex; s.bag = old.bag; s.vus = old.vus || {}; s.panos = { ...(old.panos || {}) };
  s.souvenirs = { ...(old.souvenirs || {}) };   // épilogues complets déjà vus, cumulés d'une partie à l'autre
  for (const id of ORDRE_HEROS) { const o = old.chars[id], c = s.chars[id]; c.lvl = o.lvl; c.xp = o.xp; c.job = o.job; c.eq = { ...o.eq }; fullC(c); }
  // les Échos rôdent dès le début : chacun apparaît près de son original une fois celui-ci abattu
  s.echosDur = !!old.echosDur; s.annexes.echos = 1;
  S = s; return s;
}
// partie+ (0.10.1) : on garde tout et on roule sur le jeu ; seuls l'or et l'XP des monstres montent (+35 % par partie+).
// Le défi est dans les Échos, placés dans leurs actes.
function forcePlus() { return 1 + .35 * (S.plus || 0); }
// Échos : réglés pour une équipe de niveau ECHO_REF ; ils se battent au niveau moyen de l'équipe + ECHO_ECART
// (+ECHO_ECART de plus en difficulté Échos difficile, avec ECHO_DUR fois plus de PV)
const ECHO_REF = 40, ECHO_ECART = 5, ECHO_DUR = 1.3;
function niveauEcho() { const l = team().map(h => h.lvl); return Math.round(l.reduce((a, b) => a + b, 0) / l.length) + ECHO_ECART * (S.echosDur ? 2 : 1); }
function forceEcho() { return niveauEcho() / ECHO_REF; }

/* ---------- Équipe et statistiques ---------- */
const STATS = ['hp', 'pp', 'atk', 'mag', 'def', 'spd'];
const PLACES_EQ = ['arme', 'armure', 'acc'];
function team() { return ORDRE_HEROS.map(k => S.chars[k]).filter(c => c.joined); }
const char = id => S.chars[id];
function stats(h) {
  const c = HEROS[h.id], j = CLASSES[h.job].mod, l = h.lvl - 1, o = {};
  for (const k of STATS) o[k] = Math.round((c.base[k] + c.gain[k] * l) * (j[k] || 1));
  for (const sl of PLACES_EQ) { const e = h.eq[sl] && EQUIPEMENT[h.eq[sl]]; if (e) for (const k in e.st) o[k] += e.st[k]; }
  for (const k of STATS) o[k] = Math.max(1, o[k]);
  return o;
}
const mhp = h => stats(h).hp, mpp = h => stats(h).pp;
function clampC(h) { const s = stats(h); h.hp = Math.min(h.hp, s.hp); h.pp = Math.min(h.pp, s.pp); }
function fullC(h) { const s = stats(h); h.hp = s.hp; h.pp = s.pp; }
function join(id) { const h = char(id); h.lvl = Math.max(h.lvl, char('kael').lvl); h.joined = true; fullC(h); }
function canWear(h, id, job) { const e = EQUIPEMENT[id], j = job || h.job; if (e.heros && e.heros !== h.id) return false; if (e.place === 'arme') return CLASSES[j].armes.includes(e.type); if (e.classes) return e.classes.includes(j); return true; }
function healAll(n) { for (const h of team()) { if (n === undefined) fullC(h); else if (h.hp > 0) h.hp = Math.min(mhp(h), h.hp + n); } }
function restorePP(n) { for (const h of team()) h.pp = n === undefined ? mpp(h) : Math.min(mpp(h), h.pp + n); }
function hurt(id, n) { const h = char(id); h.hp = Math.max(1, h.hp - n); }
function hurtAll(n) { for (const h of team()) if (h.hp > 0) h.hp = Math.max(1, h.hp - n); }
// expérience pour passer au niveau suivant : la part en l² ralentit la montée en fin de partie (0.9.0)
function need(l) { return Math.round(20 + 15 * l + .5 * l * l); }

/* ---------- Sac, codex, journal ---------- */
function logR(cle, v) { S.st.log.push([S.st.time, cle, v || null]); }
function addItem(k, n) { if (n > 0) finNoter(k); S.inv[k] = (S.inv[k] || 0) + n; }
function addEq(k) { finNoter(k); S.bag[k] = (S.bag[k] || 0) + 1; }
function eqVal(k) { const e = EQUIPEMENT[k]; return e.cadeau ? 0 : e.v || Math.floor((e.prix || 0) * .4); }
function itemCount() { return Object.keys(OBJETS).reduce((a, k) => a + (S.inv[k] || 0), 0); }
function best(id) { return S.best[id] || (S.best[id] = { weak: [], res: [] }); }
function seen(id) { S.codex[id] = S.codex[id] || { kills: 0 }; }
function revealAll(id) { const b = best(id); b.weak = [...MONSTRES[id].faible]; b.res = [...MONSTRES[id].resiste]; seen(id); }
function reveal(id, el, res) { const b = best(id), a = res ? b.res : b.weak; if (!a.includes(el)) a.push(el); }
// les classes du joueur (sans celle d'une invitée comme Hilde)
function classesJouables() { return Object.keys(CLASSES).filter(j => !CLASSES[j].invite); }
function unlockJob(j) { if (!S.jobs.includes(j)) S.jobs.push(j); }
// découvertes qu'on peut faire maintenant (si : la galerie profonde de la carrière s'ouvre après le boss)
function tresorsDispos(id) { return LIEUX[id].tresors.filter(f => !f.si || cond(f.si)); }
function pct(id) { return Math.round(S.z[id].found.length / LIEUX[id].tresors.length * 100); }

/* ---------- Gains et effets écrits dans les données ---------- */
// « 100 or, medaillon, 2 tonique, insigne »
function gagner(spec) {
  for (const brut of String(spec).split(',')) {
    const m = /^\s*(\d+)?\s*([\w-]+)\s*$/.exec(brut); if (!m) continue;
    const n = m[1] ? +m[1] : 1, id = m[2];
    if (id === 'or') S.gold += n;
    else if (OBJETS[id]) addItem(id, n);
    else if (EQUIPEMENT[id]) for (let i = 0; i < n; i++) addEq(id);
    else if (IMPORTANTS[id]) { if (!S.imp.includes(id)) { S.imp.push(id); SON.jingle('objet'); } }
    else console.warn('Gain inconnu :', id);
  }
}
function perdre(spec) { for (const id of String(spec).split(',').map(x => x.trim())) S.imp = S.imp.filter(k => k !== id); }
// « soin », « soin 12 », « pp », « pp 5 », « degats kael 8 », « degats tous 6 »
function appliquerEffet(spec) {
  const [quoi, a, b] = String(spec).trim().split(/\s+/);
  if (quoi === 'soin') healAll(a ? +a : undefined);
  else if (quoi === 'pp') restorePP(a ? +a : undefined);
  else if (quoi === 'degats') { if (a === 'tous') hurtAll(+b); else if (char(a).joined) hurt(a, +b); }
  else console.warn('Effet inconnu :', spec);
}

/* ---------- Progression ---------- */
function toutesEtapes() { return ACTES.flatMap(a => a.etapes); }
function fini(id) { return S.etapes.includes(id); }
// première étape de la quête principale qui n'est pas terminée (null quand tout est fini)
function etapeCourante() { return toutesEtapes().find(e => !fini(e.id)) || null; }
function acteDe(etape) { return ACTES.find(a => a.etapes.includes(etape)); }

// « fini a1.e3 et pas fini a1.e7 et annexe loup 2 » ; « objet oeuf » = l'objet important est dans le sac ;
// « finvue » = la fin du jeu a été vue (aussi en partie+) ; « ou » sépare des groupes de conditions jointes par « et »
function cond(c) {
  if (c === undefined || c === true) return true;
  if (c === false) return false;
  return String(c).split(/\s+ou\s+/).some(g => g.split(/\s+et\s+/).every(p => {
    const m = p.trim().split(/\s+/), non = m[0] === 'pas'; if (non) m.shift();
    let ok;
    if (m[0] === 'finvue') ok = (S.finVue || 0) > 0;
    else if (m[0] === 'fini') ok = fini(m[1]);
    else if (m[0] === 'annexe') ok = (S.annexes[m[1]] || 0) >= +(m[2] || 1);
    else if (m[0] === 'drapeau') ok = !!S.f[m[1]];
    else if (m[0] === 'objet') ok = S.imp.includes(m[1]);
    else { console.warn('Condition inconnue :', p); ok = false; }
    return non ? !ok : ok;
  }));
}

/* ---------- Le final (donnees/acte4.js, FINAL) ----------
   Une fois monté à l'Escalier de brume (drapeau escalier), on ne redescend plus avant d'avoir vaincu la Paupière.
   L'équipe redescend ensuite à Aerie (fin de a4.e10) et rapporte les cristaux (a4.e11, a4.e12) ; le générique
   vient à la fin de a4.e12, et la partie continue après, sans retour dans le temps. */
function dansLeFinal() { return !!S.f.escalier; }

/* ---------- Souvenirs : les six quêtes familiales ----------
   Chacune change un épilogue. Elles se ferment quand l'équipe monte l'Escalier (drapeau escalier, puis a4.e8 finie).
   S.souvenirs garde, d'une partie à l'autre, celles qu'on a finies avant d'arriver à la fin. */
const SOUVENIRS = ['aldric', 'moule', 'berceuse', 'cerfvolant', 'larmes', 'graine'];
function souvenirsFermes() { return !!S.f.escalier || fini(FINAL.depart); }
function annexeFermee(id) { return SOUVENIRS.includes(id) && !annexeFinie(id) && souvenirsFermes(); }
function souvenirsManquants() { return SOUVENIRS.filter(id => !annexeFinie(id)); }
// à la fin : on note les souvenirs de cette partie ; tous réunis (sur plusieurs parties), le Gardien des souvenirs s'ouvre
function noterSouvenirs() {
  S.souvenirs = S.souvenirs || {};
  for (const id of SOUVENIRS) if (annexeFinie(id)) S.souvenirs[id] = 1;
  if (SOUVENIRS.every(id => S.souvenirs[id])) unlockJob('souvenirs');
}

/* ---------- Quête principale : une étape peut se jouer en désordre (parmi, comme les larmes de l'Œil) ----------
   S.morceaux['e:' + id] = les morceaux déjà faits. Ce qui est jouable maintenant : [{ etape, lieu, morceau }] */
function etapeJouables() {
  const e = etapeCourante(); if (!e) return [];
  if (!e.parmi) return [{ etape: e, lieu: e.lieu }];
  const faits = S.morceaux['e:' + e.id] || [];
  return e.parmi.map((m, i) => ({ etape: e, lieu: m.lieu, morceau: i, si: m.si })).filter(m => !faits.includes(m.morceau) && (!m.si || cond(m.si)));
}
function etatLieu(id) { const L = LIEUX[id]; let e = null; for (const x of L.etats || []) if (cond(x.si)) e = x.id; return e; }
function lieuVisible(id) { return cond(LIEUX[id].visible); }
function lieuOuvert(id) { return lieuVisible(id) && cond(LIEUX[id].ouvert); }

// Quêtes annexes : 0 = pas commencée, 1 à n = étape en cours, n + 1 = terminée
// Personnages du Codex : une info apparaît quand sa condition est vraie ; S.perso[id] = nombre d'infos déjà lues
function infosPerso(id) { return PERSONNAGES[id].map((c, i) => [c, i]).filter(([c]) => cond(c)).map(([, i]) => i); }
function persoConnus() { return Object.keys(PERSONNAGES).filter(id => cond(PERSONNAGES[id][0])); }
function persoNouveau(id) { return infosPerso(id).length > (S.perso[id] || 0); }
function persoNouveautes() { return persoConnus().some(persoNouveau); }

function annexeEtat(id) { return S.annexes[id] || 0; }
function annexeOuverte(id) { return cond(ANNEXES[id].ouvre) && !annexeFermee(id); }
function annexeFinie(id) { return annexeEtat(id) > ANNEXES[id].etapes.length; }
// une étape avec saute se passe toute seule quand sa condition est vraie (l'œuf de wyverne déjà trouvé en explorant)
function annexeEtape(id) {
  const E = ANNEXES[id].etapes; let n = annexeEtat(id);
  while (n >= 1 && n <= E.length && E[n - 1].saute && cond(E[n - 1].saute)) { S.annexes[id] = ++n; delete S.morceaux[id]; }
  return n >= 1 && n <= E.length ? E[n - 1] : null;
}
// Étape « en désordre » (parmi) : ses morceaux se jouent dans l'ordre qu'on veut (les larmes de l'Œil) ;
// S.morceaux[id] = les morceaux déjà faits de l'étape en cours
function morceauxFaits(id) { return S.morceaux[id] || []; }
// ce qui peut se jouer maintenant (lieu ouvert, condition si remplie) : l'étape, ou chacun de ses morceaux pas encore faits ;
// sinon rien, et pas de « ! »
function annexeDispos(id) {
  const x = annexeEtape(id); if (!x || (x.si && !cond(x.si)) || annexeFermee(id)) return [];
  const ouvert = l => lieuOuvert(villageDuPnj(l) || l.split('.')[0]);
  if (!x.parmi) return ouvert(x.lieu) ? [x] : [];
  return x.parmi.map((m, i) => ({ ...m, morceau: i })).filter(m => !morceauxFaits(id).includes(m.morceau) && (!m.si || cond(m.si)) && ouvert(m.lieu));
}
function annexeDispo(id) { return annexeDispos(id)[0] || null; }
// toutes les étapes et tous les morceaux de quêtes annexes jouables maintenant : [quête, étape]
function annexesDispos() { const o = []; for (const a in ANNEXES) for (const x of annexeDispos(a)) o.push([a, x]); return o; }
// repère des textes d'une étape jouable : « larmes.e1 », ou « larmes.e1.m2 » pour un morceau
function cleEtape(a, x) { const n = annexeEtat(a); return x && x.morceau !== undefined ? `${a}.e${n}.m${x.morceau + 1}` : `${a}.e${n}`; }

// où se trouve l'équipe : « lanterval » (village) ou « foret.v » (une zone et son côté)
function lieuActuel() { return S.loc.split('.')[0]; }
function coteActuel() { return S.loc.split('.')[1] || null; }
// un lieu d'étape (« foret », « grotte.f », « orvan ») correspond-il à la position ?
function estIci(lieu) { return lieu === S.loc || lieu === lieuActuel(); }
// un personnage peut changer de village selon l'avancée (Roxane, Fennel) : on prend celui où il est en ce moment
function villageDuPnj(pnj) {
  const avec = Object.keys(LIEUX).filter(k => LIEUX[k].type === 'village' && LIEUX[k].pnj.some(p => p.id === pnj));
  return avec.find(k => lieuVisible(k) && LIEUX[k].pnj.some(p => p.id === pnj && cond(p.si))) || avec[0] || null;
}

// Régions : chaque région a sa carte (vallee, cote…). Une zone à deux côtés peut être à cheval sur deux régions.
function regionsDu(id) { const r = LIEUX[id].region; return !r ? ['vallee'] : typeof r === 'string' ? [r] : [...new Set(Object.values(r))]; }
function regionDe(pos) {
  const [id, c] = pos.split('.'), r = LIEUX[id].region;
  return !r ? 'vallee' : typeof r === 'string' ? r : r[c] || Object.values(r)[0];
}

/* ---------- Galerie des panoramas (1.0.1) ---------- */
// Tous les panoramas du jeu dans l'ordre de l'histoire (actes, puis quêtes annexes), avec le titre de leur étape
// et le dialogue le plus proche dans la même liste d'événements (pour retrouver ceux des parties d'avant).
let PANOS_LISTE = null;
function panoramasListe() {
  if (PANOS_LISTE) return PANOS_LISTE;
  const L = [], vu = new Set();
  const parcourir = (evts, titre) => {
    (evts || []).forEach((ev, i) => {
      const [type, ...a] = ev;
      if (type === 'panorama' && !vu.has(a[0]) && IMAGES[a[0]]) {
        vu.add(a[0]);
        let cle = null;
        for (let d = 1; d < evts.length && !cle; d++) for (const j of [i + d, i - d]) if (evts[j] && evts[j][0] === 'dialogue') { cle = evts[j][1]; break; }
        L.push({ id: a[0], titre, cle });
      }
      if (type === 'traversee' && a[1] && a[1].milieu) parcourir(a[1].milieu, titre);
      if (type === 'choix' && a[1]) for (const k in a[1]) parcourir(a[1][k], titre);
      if (type === 'si') { parcourir(a[1], titre); parcourir(a[2], titre); }
    });
  };
  const etape = (e, titre) => { if (e.parmi) e.parmi.forEach(m => parcourir(m.evenements, titre)); else parcourir(e.evenements, titre); };
  for (const a of ACTES) for (const e of a.etapes) etape(e, e.id + '.titre');
  for (const id in ANNEXES) { parcourir(ANNEXES[id].offre, id + '.titre'); ANNEXES[id].etapes.forEach(e => etape(e, id + '.titre')); }
  return (PANOS_LISTE = L);
}
function panoramasVusAvant(vus) {
  const p = {};
  for (const x of panoramasListe()) if (x.cle && vus[x.cle]) p[x.id] = 1;
  return p;
}
