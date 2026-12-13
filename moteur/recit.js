/* Lanterval · le récit : joue dans l'ordre les événements d'une étape (donnees/acte1.js, annexes.js).
   En mode silencieux (outil de test), seuls les changements d'état sont appliqués : ni texte, ni combat. */

// Les dernières bulles lues (relire les dialogues, 1.0.1) : en mémoire seulement, pas dans la sauvegarde
const RELU = [], RELU_MAX = 40;
// Joue les bulles d'un repère. Si le repère contient un choix (« > id : texte »), renvoie l'id choisi.
async function dialogue(cle, ctx, suite) {
  const L = lignes(cle);
  if (!L) { console.warn('Texte manquant :', cle); return null; }
  const opts = [], bulles = [];
  let titre = ctx.titre;
  for (const l of L) {
    const m = /^>\s*([\w-]+)\s*:\s*([^|]+?)\s*(?:\|\s*(.+))?$/.exec(l);
    if (m) opts.push({ k: m[1], label: html(m[2]), sub: m[3] ? html(m[3]) : '', ic: m[1] === 'non' ? 'back' : ctx.style === 'side' ? 'paw' : 'run', cls: m[1] === 'non' ? 'ghost' : ctx.style || '' });
    else if (l.startsWith('##')) bulles.push({ titre: l.replace(/^##\s*/, '') });
    else bulles.push(bulle(l));
  }
  const dernier = bulles.map(b => !b.titre).lastIndexOf(true);
  // en partie+, une scène déjà vue peut être passée (sauf la dernière bulle s'il y a un choix à faire)
  const passable = S && S.plus && S.vus && S.vus[cle];
  let choix = null;
  for (let i = 0; i < bulles.length; i++) {
    const b = bulles[i];
    if (b.titre) { titre = b.titre; continue; }
    const o = b.qui ? { who: b.nom, portrait: b.qui } : { title: titre };
    if (i === dernier && opts.length) o.choices = opts;
    else if (b.bouton) o.choices = [{ label: html(b.bouton), ic: i === dernier && suite === 'combat' ? 'sword' : 'run', cls: i === dernier && suite === 'combat' ? 'main' : '' }];
    else if (i === dernier && suite === 'combat') o.choices = [{ label: esc(t('combattre')), ic: 'sword', cls: 'main' }];
    if (passable && i < dernier) o.choices = [...(o.choices || [{ label: esc(t('continuer')), k: 0, ic: 'run' }]), { k: '__passer', label: esc(t('recit.passer')), ic: 'play', cls: 'ghost' }];
    RELU.push({ nom: b.qui ? b.nom : null, qui: b.qui || null, titre, texte: b.texte }); if (RELU.length > RELU_MAX) RELU.shift();
    o.relire = true;
    choix = await show(b.tuto ? encadreTuto(html(b.texte)) : html(b.texte), o);
    if (choix === '__passer') { if (opts.length) { i = dernier - 1; continue; } break; }
  }
  if (S && S.vus) S.vus[cle] = 1;
  return opts.length ? choix : null;
}

const EVENEMENTS = {
  async dialogue([cle], ctx, suite) { if (!ctx.silencieux) await dialogue(cle, ctx, suite); },
  async panorama([id], ctx) { if (S.panos) S.panos[id] = 1; if (!ctx.silencieux) { setDecor(id, { pano: true }); ovc().innerHTML = ''; SON.panorama(id); } },
  async decor(a, ctx) { if (!ctx.silencieux) { SON.ambiance(); setDecor(decorDuLieu(lieuActuel()), { lueur: lueurDuLieu(lieuActuel()) }); ovc().innerHTML = ''; } },
  async rejoint([id]) { join(id); },
  async presente([id], ctx) { if (!ctx.silencieux) await joinCard(id, id === 'kael' ? t('recit.heros') : t('recit.rejoint', { nom: t('parle.' + id) })); },
  async combat([ids, o], ctx) {
    if (ctx.silencieux) return;
    o = o || {};
    if (o.conseil) await show(encadreTuto(tx(o.conseil).replace(/^\?\s+/, '')), { title: t('combat.conseil'), choices: [{ label: esc(t('combattre')), ic: 'sword', cls: 'main' }] });
    await battle(ids.split(/\s+/), { zone: lieuActuel(), canFlee: false, quest: true, boss: !!o.boss, perdu: !!o.perdu, equipe: o.equipe ? o.equipe.split(/\s+/) : null, invitee: o.invitee || null });
  },
  async gagne([spec]) { gagner(spec); hud(); },
  async perd([spec]) { perdre(spec); },
  async classes([liste]) { liste.split(/\s+/).forEach(unlockJob); },
  async soin() { healAll(); },
  // « !escalier » retire le drapeau
  async drapeau([id]) { if (id.startsWith('!')) delete S.f[id.slice(1)]; else S.f[id] = true; },
  // « fer » : la quête annexe démarre sans passer par l'offre de son donneur (quêtes qui s'enchaînent)
  async lance([id], ctx) { if (annexeEtat(id)) return; S.annexes[id] = 1; if (!ctx.silencieux) finQueteDebut(t(id + '.titre')); if (!ctx.silencieux) logR('journal.log.annexe', { titre: id + '.titre' }); },
  async degats([spec]) { appliquerEffet('degats ' + spec); },
  async revele([spec]) { const [id, el] = spec.split(/\s+/); if (el) { reveal(id, el); seen(id); } else revealAll(id); },
  async position([pos]) { S.loc = pos; },
  // « volcan v6 » : la découverte fixe d'une zone est faite (l'œuf trouvé par une quête ne se retrouve pas en explorant)
  async trouve([spec], ctx) { const [z, f] = spec.split(/\s+/); if (S.z[z].found.includes(f)) return; S.z[z].found.push(f); await paliers(z, ctx.silencieux); },
  async traversee([vers, o], ctx, suite, id) {
    if (ctx.silencieux) { if (o && o.milieu) await jouer(o.milieu, ctx, id + '.'); S.loc = vers; return; }
    const milieu = o && o.milieu ? () => jouer(o.milieu, ctx, id + '.') : null;
    // reprise au milieu de la traversée : on ne refait pas le trajet
    if (ctx.reprise && ctx.reprise.fait.some(f => f.startsWith(id + '.'))) { if (milieu) await milieu(); }
    else await traverse(lieuActuel(), coteActuel(), vers.split('.')[1], { milieu });
    S.loc = vers;
  },
  async choix([cle, branches], ctx, suite, id) {
    const r = ctx.reprise, k = ctx.silencieux ? Object.keys(branches).find(x => x !== 'non') : r && r.choix[id] ? r.choix[id] : await dialogue(cle, ctx);
    if (r) r.choix[id] = k;
    if (branches[k]) await jouer(branches[k], ctx, id + '.');
  },
  async stop(a, ctx) { ctx.stop = true; },
  async message([cle], ctx) { if (!ctx.silencieux) S.msg = tx(cle); },
  async trailer(a, ctx) { if (!ctx.silencieux) await finActe1(); },
  // « si » : joue la première liste si la condition est vraie, sinon la seconde (épilogues selon les quêtes finies)
  async si([c, alors, sinon], ctx, suite, id) {
    const oui = cond(c), evts = oui ? alors : sinon;
    if (evts) await jouer(evts, ctx, id + (oui ? '.a.' : '.s.'));
  },
  // tous les monstres du Codex, faiblesses et résistances comprises (récompense des Échos)
  async codex() { for (const id in MONSTRES) revealAll(id); },
  // au pied de l'Escalier : les quêtes familiales pas finies, qui vont se fermer (repère avec {liste})
  async souvenirs([cle], ctx) {
    const m = souvenirsManquants(); if (ctx.silencieux || !m.length) return;
    const b = bulle(t(cle, { liste: m.map(id => t(id + '.titre')).join(', ') }));
    await show(b.tuto ? encadreTuto(html(b.texte)) : html(b.texte), b.qui ? { who: b.nom, portrait: b.qui } : { title: ctx.titre });
  },
  // fin du jeu : souvenirs notés, générique, puis l'écran de fin (bilan, la suite du monde, partie+)
  async fin_jeu(a, ctx) {
    S.fins = (S.fins || 0) + 1; S.finVue = (S.finVue || 0) + 1; S.finPartie = true; noterSouvenirs();
    if (!ctx.silencieux) { logR('journal.log.fin'); await generique(); S.screen = 'fin'; }
  }
};

/* Point de reprise : chaque événement joué est noté dans S.reprise (sauvegardé avec la partie).
   Si la page est fermée en pleine étape, l'étape reprend après le dernier événement joué :
   un combat gagné n'est pas rejoué, un objet reçu n'est pas redonné. Les décors sont toujours rejoués. */
const VISUELS = ['panorama', 'decor'];
function pointDeReprise(k) {
  if (!S.reprise || S.reprise.k !== k) S.reprise = { k, fait: [], choix: {} };
  return S.reprise;
}
async function jouer(evts, ctx, chemin = '') {
  for (let i = 0; i < evts.length; i++) {
    if (ctx.stop) return;
    const [type, ...args] = evts[i], id = chemin + i, r = ctx.reprise;
    if (!EVENEMENTS[type]) { console.warn('Événement inconnu :', type); continue; }
    // les décors ne sont jamais sautés (même si une mise à jour a décalé les numéros d'événements)
    if (r && r.fait.includes(id) && !VISUELS.includes(type)) continue;
    // un dialogue suivi d'un combat (sans conseil) se termine par le bouton « Combattre »
    const n = evts[i + 1], suite = n && n[0] === 'combat' && !(n[2] && n[2].conseil) ? 'combat' : null;
    await EVENEMENTS[type](args, ctx, suite, id);
    if (r && !VISUELS.includes(type)) { r.fait.push(id); save(); }
  }
}
// à l'ouverture d'une partie : relance l'étape interrompue, s'il y en a une
function reprendre() {
  const r = S.reprise; if (!r) return null;
  const [type, id, n, m] = r.k.split(':'), e = type === 'e' && toutesEtapes().find(x => x.id === id);
  if (e && !fini(id) && etapeCourante() === e) return () => jouerEtape(e, false, n === undefined ? undefined : +n);
  if (type === 'a' && ANNEXES[id] && annexeEtat(id) === +n) return () => jouerAnnexe(id, false, m === undefined ? undefined : +m);
  if (type === 'o' && ANNEXES[id] && !annexeEtat(id)) return () => jouerOffre(id);
  S.reprise = null; return null;
}

// titre d'une étape (ou d'un de ses morceaux : <étape>.m<k>.titre et .bouton)
function titreEtape(e, morceau) {
  const c = morceau === undefined ? e.id : `${e.id}.m${morceau + 1}`;
  return existe(c + '.bouton') ? t(c + '.bouton') : t(c + '.titre');
}

// morceau : pour une étape en désordre (parmi), le morceau joué ; l'étape est finie quand tous ses morceaux le sont
async function jouerEtape(e, silencieux, morceau) {
  if (e.parmi && morceau === undefined) {
    // outil de test (silencieux) : tous les morceaux d'un coup ; sinon le premier jouable
    if (silencieux) { for (let i = 0; i < e.parmi.length; i++) await jouerEtape(e, true, i); return true; }
    const x = etapeJouables()[0]; if (!x) return false; morceau = x.morceau;
  }
  const evts = e.parmi ? e.parmi[morceau].evenements : e.evenements, k = 'e:' + e.id + (e.parmi ? ':' + morceau : '');
  const ctx = { titre: titreEtape(e, morceau), silencieux, reprise: silencieux ? null : pointDeReprise(k) };
  await jouer(evts, ctx);
  if (!silencieux) S.reprise = null;
  if (ctx.stop) return false;
  if (e.parmi) {
    const cle = 'e:' + e.id, faits = (S.morceaux[cle] || []).filter(x => x !== morceau);
    S.morceaux[cle] = [...faits, morceau];
    if (S.morceaux[cle].length < e.parmi.length) return true;
    delete S.morceaux[cle];
  }
  if (!fini(e.id)) S.etapes.push(e.id);
  if (!silencieux) logR('journal.log.etape', { titre: e.id + '.titre' });
  return true;
}

// Quête annexe : l'offre au donneur, puis chaque étape
async function jouerOffre(id) {
  const ctx = { titre: t(id + '.titre'), style: 'side', reprise: pointDeReprise('o:' + id) };
  await jouer(ANNEXES[id].offre, ctx);
  S.reprise = null;
  if (ctx.stop) return;
  S.annexes[id] = 1;
  finQueteDebut(t(id + '.titre'));
  logR('journal.log.annexe', { titre: id + '.titre' });
}
// morceau : pour une étape en désordre (parmi), le morceau joué ; l'étape est finie quand tous ses morceaux le sont
async function jouerAnnexe(id, silencieux, morceau) {
  const e = annexeEtape(id), n = annexeEtat(id);
  if (e.parmi && morceau === undefined) morceau = annexeDispo(id).morceau;
  const evts = e.parmi ? e.parmi[morceau].evenements : e.evenements, k = `a:${id}:${n}` + (e.parmi ? ':' + morceau : '');
  const ctx = { titre: t(id + '.titre'), style: 'side', silencieux, reprise: silencieux ? null : pointDeReprise(k) };
  // une quête lancée pendant l'étape montre son cadre après « Quête accomplie » (finitions.js)
  if (!silencieux) finDiffererQuetes();
  try {
    await jouer(evts, ctx);
    if (!silencieux) S.reprise = null;
    if (ctx.stop) return;
    if (e.parmi) {
      S.morceaux[id] = [...morceauxFaits(id).filter(x => x !== morceau), morceau];
      if (S.morceaux[id].length < e.parmi.length) return;
      delete S.morceaux[id];
    }
    S.annexes[id] = n + 1;
    if (annexeFinie(id) && !silencieux) { SON.jingle('quete'); finQuete(t(id + '.titre')); logR('journal.log.annexeFinie', { titre: id + '.titre' }); }
  } finally { if (!silencieux) finLibererQuetes(); }
}

/* Générique de fin, en plein écran sur le village en paix : les lignes de « generique » apparaissent une à une
   (« ## » : titre ; « Rôle | Nom »). Un appui accélère ; une fois tout affiché, un appui ferme. */
function generique() {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'accueil generique';
    const L = lignes('generique') || [];
    d.innerHTML = `<img class="flou on" alt="" src="${imgSrc('titre.paix')}"><img class="fond on" alt="" src="${imgSrc('titre.paix')}"><div class="voile"></div><div class="defile">${L.map((l, i) => {
      const [a, b] = l.split('|').map(x => x.trim());
      const c = l.startsWith('##') ? `<h2>${html(l.replace(/^##\s*/, ''))}</h2>` : b ? `<span>${html(a)}</span><b>${html(b)}</b>` : `<p>${html(a)}</p>`;
      return `<div class="cr" style="animation-delay:${(0.6 + i * 1.1).toFixed(1)}s">${c}</div>`;
    }).join('')}</div><p class="go">${esc(t('generique.fermer'))}</p>`;
    document.body.appendChild(d);
    SON.musique('epilogue');
    const fin = 600 + L.length * 1100 + 900;
    let t0 = performance.now();
    d.querySelector('.go').style.animationDelay = (fin / 1000).toFixed(1) + 's, ' + (fin / 1000 + 1).toFixed(1) + 's';
    d.addEventListener('click', () => {
      if (performance.now() - t0 < fin) { d.classList.add('vite'); t0 = -1e9; return; }   // tout afficher d'un coup
      d.classList.add('out'); setTimeout(() => d.remove(), 600); res();
    });
  });
}

