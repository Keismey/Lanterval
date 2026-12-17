/* Lanterval · finitions visuelles (essais du 13/12) : rien ne change au jeu, seulement ce qu'on voit.
   1 traînée des barres de PV et héros en danger · 2 jauge d'Union · 3 enchaînement · 4 ambiance des lieux
   5 bandeau « Nouvelle région » · 6 ruban de quête finie · 7 or qui vole vers la bourse · 8 tracé des chemins débloqués
   9 fondu entre les écrans · 10 portrait de celui qui parle. */

/* ---------- 1. Barres de PV : traînée blanche, héros en danger ---------- */
const FIN_PV = {}, FIN_TR = {};
function finBarres() {
  if (!B) return;
  // les cadres sont redessinés souvent : la traînée en cours est remise à chaque fois, là où elle en était
  const voir = (cle, bar, pct) => {
    if (!bar) return;
    const avant = FIN_PV[cle], now = performance.now(); FIN_PV[cle] = pct;
    if (avant !== undefined && avant > pct + .5) { const tr = FIN_TR[cle]; FIN_TR[cle] = { de: tr && now - tr.t0 < 1400 ? Math.max(tr.de, avant) : avant, a: pct, t0: now }; efRelance(bar, 'fin-touche'); }
    const tr = FIN_TR[cle]; if (!tr) return;
    const ecoule = now - tr.t0; if (ecoule >= 1400) { delete FIN_TR[cle]; return; }
    bar.querySelectorAll('.fin-trainee').forEach(x => x.remove());
    const b = document.createElement('b'); b.className = 'fin-trainee';
    b.style.left = tr.a + '%'; b.style.width = (tr.de - tr.a) + '%'; b.style.animationDelay = -ecoule + 'ms';
    bar.appendChild(b); setTimeout(() => b.remove(), 1400 - ecoule);
  };
  B.team.forEach(h => {
    const c = document.querySelector(`.pcard[data-h="${h.id}"]`); if (!c) return;
    const m = hs(h).hp, pct = h.hp / m * 100;
    voir('h' + h.id, c.querySelector('.bar:not(.pp)'), pct);
    c.classList.toggle('fin-danger', h.hp > 0 && pct <= 25);
  });
  B.enemies.forEach((e, i) => voir('e' + i + e.id, document.querySelector(`.einfo[data-ei="${i}"] .bar`), Math.max(0, e.hp / e.mhp * 100)));
}

/* ---------- 2. Jauge d'Union et 3. enchaînement ---------- */
let FIN_UNION = 0, FIN_CHAINE = 0;
function finMeta() {
  if (!B) return;
  const pips = document.querySelectorAll('.bmeta .pips b');
  if (B.union > FIN_UNION && pips.length) {
    for (let i = FIN_UNION; i < B.union; i++) if (pips[i]) pips[i].classList.add('fin-neuf');
    SON.bruitage('unionPip');
  }
  const pl = document.querySelector('.bmeta .pips'); if (pl) pl.classList.toggle('fin-pleine', B.union >= 3);
  FIN_UNION = B.union;
  const ch = document.querySelector('.bmeta .chain:not(.sceau)');
  if (ch && B.streak > 0) {
    ch.classList.add('fin-n' + Math.min(B.streak, 3));
    if (B.streak > FIN_CHAINE) { ch.classList.add('fin-monte'); SON.bruitage('chaine'); }
  }
  FIN_CHAINE = B.streak;
}
function finCombatDebut() { FIN_UNION = 0; FIN_CHAINE = 0; for (const k in FIN_PV) delete FIN_PV[k]; for (const k in FIN_TR) delete FIN_TR[k]; }

/* ---------- 4. Ambiance des lieux : de légères particules sur le décor ---------- */
const AMBIANCES = {
  col: 'neige', pic: 'neige', foret: 'lucioles', lanterval: 'lucioles', lanternes: 'lucioles',
  grotte: 'poussiere', mines: 'poussiere', carriere: 'poussiere', marais: 'brume', escalier: 'brume',
  salvent: 'embruns', epave: 'embruns', phare: 'embruns', champs: 'cendres', forgecendre: 'cendres', volcan: 'braises',
  pont: 'vent', aerie: 'vent', ruines: 'vent'
};
function finAmbiance(idDecor, pano) {
  const box = $('#decor'); if (!box || !S || pano || /carte/.test(idDecor || '')) return;
  const a = AMBIANCES[lieuDe(S.loc)]; if (!a) return;
  const n = { neige: 26, lucioles: 14, poussiere: 18, brume: 5, embruns: 18, cendres: 22, braises: 20, vent: 9 }[a];
  let h = '';
  for (let i = 0; i < n; i++) h += `<i style="--x:${rnd(0, 100).toFixed(1)}%;--y:${rnd(0, 100).toFixed(1)}%;--t:${rnd(4, 11).toFixed(1)}s;--r:-${rnd(0, 11).toFixed(1)}s;--s:${rnd(.5, 1.4).toFixed(2)}"></i>`;
  box.insertAdjacentHTML('beforeend', `<div class="fin-amb fin-${a}" aria-hidden="true">${h}</div>`);
}

/* ---------- 5. Bandeau « Nouvelle région » ---------- */
function finRegion() {
  if (!S || !S.loc || ['title', 'fin', 'intro'].includes(S.screen)) return;
  const r = regionDe(S.loc);
  if (!S.regVues) { S.regVues = [r]; return; }
  if (S.regVues.includes(r)) return;
  S.regVues.push(r);
  const d = document.createElement('div'); d.className = 'ef-entree-boss fin-region';
  d.innerHTML = `<div class="ef-boss"><small>${esc(t('fin.region'))}</small><b>${esc(t('fin.region.' + r))}</b></div>`;
  $('#scene').appendChild(d); setTimeout(() => d.remove(), 3400);
  SON.bruitage('region');
}

/* ---------- 6. Quête annexe : un cadre au début (parchemin bleu) et à la fin (sceau doré) ---------- */
// Les cadres ne se superposent jamais : chacun attend la fin du précédent. Une quête lancée pendant une étape
// de quête annexe (« lance ») attend la fin de cette étape, pour que « Quête accomplie » passe avant « Nouvelle quête ».
let FIN_Q_LIBRE = 0, FIN_Q_DIFF = null;
function finCadreQuete(genre, titre) {
  if (genre === 'debut' && FIN_Q_DIFF) { FIN_Q_DIFF.push(titre); return; }
  const now = performance.now(), dans = Math.max(0, FIN_Q_LIBRE - now);
  FIN_Q_LIBRE = now + dans + 3300;
  if (dans) { setTimeout(() => finMontrerQuete(genre, titre), dans); return; }
  finMontrerQuete(genre, titre);
}
function finDiffererQuetes() { FIN_Q_DIFF = FIN_Q_DIFF || []; }
function finLibererQuetes() { const l = FIN_Q_DIFF || []; FIN_Q_DIFF = null; l.forEach(x => finCadreQuete('debut', x)); }
function finMontrerQuete(genre, titre) {
  if (!$('#scene')) return;
  const d = document.createElement('div'); d.className = 'fin-quete ' + genre;
  d.innerHTML = `<div class="fq-cadre"><span class="fq-orne g"></span><span class="fq-orne d"></span>
    <small>${esc(t(genre === 'fin' ? 'fin.quete' : 'fin.quete.debut'))}</small><b>${esc(titre)}</b><i class="fq-reflet"></i></div>`;
  $('#scene').appendChild(d); setTimeout(() => d.remove(), 3600);
  if (genre === 'fin') { setTimeout(() => efGerbe(50, 40, '#ffd77a', 30, { force: 1.4 }), 650); }
  else { SON.bruitage('queteDebut'); setTimeout(() => efGerbe(50, 40, '#bfe3ff', 16, { force: 1.1 }), 500); }
}
const finQuete = titre => finCadreQuete('fin', titre);
const finQueteDebut = titre => finCadreQuete('debut', titre);

/* ---------- Boutique : un petit cadre flottant sur le décor pour chaque achat ou vente ---------- */
function finTicket(texteHtml, genre) {
  const sc = $('#scene'); if (!sc) return;
  sc.querySelectorAll('.fin-ticket').forEach(x => x.remove());
  const d = document.createElement('div'); d.className = 'fin-ticket ' + genre;
  d.innerHTML = `<span class="ft-ic">${ic('coin')}</span><span class="ft-t">${texteHtml}</span>`;
  sc.appendChild(d); setTimeout(() => d.remove(), 2600);
}

/* ---------- 7. Or : halo qui pulse sur la bourse, doré au gain, rouge à la dépense ---------- */
let FIN_OR = null;
function finOr() {
  const p = document.querySelector('#hud .pillv.gold'); if (!p || !S) return;
  const avant = FIN_OR; FIN_OR = S.gold;
  if (avant === null || avant === S.gold) return;
  efRelance(p, S.gold > avant ? 'fin-gain' : 'fin-perte');
}

/* ---------- 8. Carte : le chemin débloqué se dessine (sans bloquer : on peut partir tout de suite) ---------- */
function finTraceNeuf(k) {
  if (!S.traces) return false;
  if (S.traces.includes(k)) return false;
  S.traces.push(k); return true;
}
function finTraceInit(cles) { if (!S.traces) S.traces = cles.slice(); }
function finTracer() {
  const lignes = [...document.querySelectorAll('.map line.fin-neuf')]; if (!lignes.length) return;
  SON.bruitage('trace');
  lignes.forEach((l, j) => {
    const x1 = +l.getAttribute('x1'), y1 = +l.getAttribute('y1'), x2 = +l.dataset.x2, y2 = +l.dataset.y2, t0 = performance.now() + 250 + j * 400, dur = 2000;
    const pt = document.createElement('i'); pt.className = 'fin-pointe'; pt.style.left = x1 + '%'; pt.style.top = y1 + '%';
    l.closest('.map').appendChild(pt);
    const pas = now => {
      if (!l.isConnected) return;
      const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, x = x1 + (x2 - x1) * e, y = y1 + (y2 - y1) * e;
      l.setAttribute('x2', x); l.setAttribute('y2', y); pt.style.left = x + '%'; pt.style.top = y + '%';
      if (k < 1) requestAnimationFrame(pas); else { l.classList.remove('fin-neuf'); pt.remove(); const n = document.querySelector(`.map .node[data-n="${l.dataset.b}"]`); if (n) efRelance(n, 'fin-pop'); }
    };
    requestAnimationFrame(pas);
  });
}

/* ---------- 9. Fondu rapide entre village, zone et carte ---------- */
let FIN_ECRAN = '';
function finFondu() {
  if (!S) return;
  const k = S.screen + '|' + (S.screen === 'map' ? regionDe(S.loc) : lieuDe(S.loc || ''));
  if (FIN_ECRAN && k !== FIN_ECRAN) { efRelance($('#scene'), 'fin-fondu'); efRelance($('#panel'), 'fin-fondu'); }
  FIN_ECRAN = k;
}

/* ---------- 11. Micro-pause à l'impact : sur une faiblesse, le jeu se fige un instant (plus long si la garde casse) ---------- */
async function finArret(e, casse) {
  const u = efUnit(e), sc = $('#scene'); if (!u) return;
  u.classList.add('fin-arret'); sc.classList.add('fin-gel');
  await wait(casse ? 120 : 65);
  u.classList.remove('fin-arret'); sc.classList.remove('fin-gel');
}

/* ---------- 12. Coup final d'un boss : flash, ralenti, silence, puis la fanfare ---------- */
// la barre du boss descend d'abord à 0 (avec sa traînée), puis la mort se joue
async function finBarreVide(e) {
  const i = B.enemies.indexOf(e), bar = document.querySelector(`.einfo[data-ei="${i}"] .bar`);
  if (!bar) return;
  const j = bar.querySelector('i'); if (j) j.style.width = '0%';
  bar.classList.add('low'); finBarres();
  await wait(650);
}
async function finCoupFinal(e) {
  const u = efUnit(e), sc = $('#scene');
  SON.musique(null); SON.bruitage('coupFinal');
  const f = document.createElement('div'); f.className = 'fin-flash'; sc.appendChild(f); setTimeout(() => f.remove(), 1400);
  sc.classList.add('fin-final');
  if (u) u.classList.add('fin-final-u');
  await wait(900);
  if (u) { u.classList.remove('bondit', 'touche', 'rage'); u.classList.add('dissout'); setTimeout(() => u.classList.remove('dissout'), 1600); }
  const [x, y] = epos(e); efGerbe(x, y + 10, '#fff4d0', 40, { haut: true, force: 1.6 });
  await wait(1300);
  sc.classList.remove('fin-final');
}

/* ---------- 10. Dialogues : le portrait de celui qui prend la parole ---------- */
let FIN_ORATEUR = null;
function finOrateur(qui) {
  const a = document.querySelector('#panel .who .av');
  if (qui && a && qui !== FIN_ORATEUR) efRelance(a, 'fin-parle');
  FIN_ORATEUR = qui || null;
}
