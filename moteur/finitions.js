/* Lanterval · finitions visuelles (essais du 13/12) : rien ne change au jeu, seulement ce qu'on voit.
   1 traînée des barres de PV et héros en danger · 2 jauge d'Union · 3 enchaînement · 4 ambiance des lieux
   5 bandeau « Nouvelle région » · 6 ruban de quête finie · 7 or qui vole vers la bourse · 8 tracé des chemins débloqués
   9 fondu entre les écrans · 10 portrait de celui qui parle. */

/* ---------- 1. Barres de PV : traînée blanche, héros en danger ---------- */
const FIN_PV = {};
function finBarres() {
  if (!B) return;
  const voir = (cle, bar, pct) => {
    if (!bar) return;
    const avant = FIN_PV[cle]; FIN_PV[cle] = pct;
    if (avant === undefined || avant <= pct + .5) return;
    const tr = document.createElement('b'); tr.className = 'fin-trainee';
    tr.style.left = pct + '%'; tr.style.width = (avant - pct) + '%';
    bar.appendChild(tr); setTimeout(() => tr.remove(), 1100);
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
function finCombatDebut() { FIN_UNION = 0; FIN_CHAINE = 0; for (const k in FIN_PV) delete FIN_PV[k]; }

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

/* ---------- 6. Quête annexe terminée : ruban doré ---------- */
function finQuete(titre) {
  const d = document.createElement('div'); d.className = 'fin-ruban';
  d.innerHTML = `<div><small>${esc(t('fin.quete'))}</small><b>${esc(titre)}</b></div>`;
  $('#scene').appendChild(d); setTimeout(() => d.remove(), 3200);
  efGerbe(50, 42, '#ffd77a', 22, { force: 1.2 });
}

/* ---------- 7. Or : les pièces volent vers la bourse, le compteur défile ---------- */
let FIN_OR = null;
function finOr() {
  const p = document.querySelector('#hud .pillv.gold'); if (!p || !S) return;
  const avant = FIN_OR; FIN_OR = S.gold;
  if (avant === null || avant === S.gold) return;
  const n = p.childNodes[1]; if (!n || n.nodeType !== 3) return;
  const gain = S.gold > avant, t0 = performance.now(), dur = 650, fin = S.gold;
  const pas = now => { const k = Math.min(1, (now - t0) / dur); if (FIN_OR !== fin) return; n.textContent = Math.round(avant + (fin - avant) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(pas); };
  n.textContent = avant; requestAnimationFrame(pas);
  p.classList.remove('fin-gain', 'fin-perte'); void p.offsetWidth; p.classList.add(gain ? 'fin-gain' : 'fin-perte');
  const app = $('#app').getBoundingClientRect(), r = p.getBoundingClientRect(), bx = r.left + 16 - app.left, by = r.top + r.height / 2 - app.top;
  const sx = app.width / 2, sy = app.height * .42, nb = Math.min(8, 3 + Math.floor(Math.abs(fin - avant) / 20));
  for (let i = 0; i < nb; i++) {
    const c = document.createElement('i'); c.className = 'fin-piece';
    const [x0, y0, x1, y1] = gain ? [sx + rnd(-40, 40), sy + rnd(-20, 20), bx, by] : [bx, by, bx + rnd(-30, 50), by + rnd(60, 110)];
    c.style.cssText = `left:${x0}px;top:${y0}px;--dx:${x1 - x0}px;--dy:${y1 - y0}px;animation-delay:${i * 55}ms`;
    if (!gain) c.classList.add('perte');
    $('#app').appendChild(c); setTimeout(() => c.remove(), 900 + i * 55);
  }
  SON.bruitage(gain ? 'pieces' : 'depense');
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

/* ---------- 10. Dialogues : le portrait de celui qui prend la parole ---------- */
let FIN_ORATEUR = null;
function finOrateur(qui) {
  const a = document.querySelector('#panel .who .av');
  if (qui && a && qui !== FIN_ORATEUR) efRelance(a, 'fin-parle');
  FIN_ORATEUR = qui || null;
}
