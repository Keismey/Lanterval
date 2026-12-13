/* Lanterval · effets de ressenti en combat (image et son seulement, rien sur le gameplay), 1.0.2. */

const efUnit = e => document.querySelector(`.unit[data-u="${B.enemies.indexOf(e)}"]`);
const efCarte = h => document.querySelector(`.pcard[data-h="${h.id}"]`);
function efRelance(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function efGerbe(x, y, couleur, n, o) {
  o = o || {}; let h = '';
  for (let i = 0; i < n; i++) {
    const a = o.haut ? -Math.PI / 2 + rnd(-.9, .9) : Math.random() * Math.PI * 2, r = rnd(25, 70) * (o.force || 1);
    h += `<i class="ap" style="--c:${couleur};--dx:${(Math.cos(a) * r).toFixed(0)}px;--dy:${(Math.sin(a) * r - (o.haut ? 20 : 0)).toFixed(0)}px;--s:${rnd(3, 7).toFixed(1)}px;--d:${rnd(500, 900).toFixed(0)}ms"></i>`;
  }
  animPose(`<div class="apg" style="left:${x}%;top:${y}%">${h}</div>`, 1000, o.ou);
}

// 1. garde brisée : un écu doré, fin et translucide, apparaît devant le monstre, se fend en deux et tombe en éclats
const EF_ECU = 'M50 4 L90 16 Q90 62 50 96 Q10 62 10 16 Z';
function effetBrise(e) {
  const [x, y] = epos(e), u = efUnit(e), taille = Math.round(Math.max(64, Math.min(120, (u ? u.offsetHeight : 100) * .55)));
  const ecu = cote => `<svg class="ef-ecu ${cote}" viewBox="0 0 100 100"><defs><linearGradient id="efg${cote}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#e9b949" stop-opacity=".12"/></linearGradient></defs><path d="${EF_ECU}" fill="url(#efg${cote})" stroke="#ffe7a3" stroke-width="2.2" stroke-linejoin="round"/><path d="M50 13 L80 22 Q80 58 50 86 Q20 58 20 22 Z" fill="none" stroke="#fff3cc" stroke-width=".8" stroke-opacity=".7"/><path d="M50 30 L56 44 L50 58 L44 44 Z" fill="#fff6d8" fill-opacity=".75"/></svg>`;
  let h = '';
  for (let i = 0; i < 8; i++) h += `<i class="ef-eclat" style="--dx:${rnd(-70, 70).toFixed(0)}px;--dy:${rnd(10, 70).toFixed(0)}px;--r:${rnd(-220, 220).toFixed(0)}deg;--s:${rnd(5, 10).toFixed(0)}px"></i>`;
  animPose(`<div class="ef-bouclier" style="left:${x}%;top:${y + 12}%;--t:${taille}px">${ecu('g')}${ecu('d')}<svg class="ef-fente" viewBox="0 0 100 100"><path d="M50 2 L46 22 L55 38 L45 55 L53 72 L49 98"/></svg>${h}</div>`, 1200);
  animPose(`<div class="ef-brise-txt" style="left:${x}%;top:${y - 2}%">${esc(t('combat.fx.brise'))}</div>`, 1250);
}
// 2. mort : flash blanc puis dissolution vers le haut
function effetMort(e) {
  // le monstre mort ne garde aucune autre animation (bond, coup reçu…), puis .mort le cache pour de bon
  const u = efUnit(e); if (u) { u.classList.remove('bondit', 'touche', 'rage'); u.classList.add('dissout'); setTimeout(() => u.classList.remove('dissout'), 900); }
  const [x, y] = epos(e);
  efGerbe(x, y + 14, '#fff4d0', 18, { haut: true, force: 1.2 });
}
// 3. le monstre bondit vers l'avant en frappant ; coup puissant : éclair rouge
function effetAssaut(e) { efRelance(efUnit(e), 'bondit'); }
function effetCoupFort() { const s = $('#scene'); efRelance(s, 'ef-rouge'); }
// 5. un monstre qui se soigne
function effetSoinMonstre(x, y) { efGerbe(x, y + 10, '#7dff9a', 14, { haut: true }); }
// 6. coup reçu : griffure sur la carte, voile rouge si le coup est gros
function effetCoupRecu(c, d, max) {
  const k = efCarte(c); if (!k) return;
  animPose(`<div class="ef-griffe" style="--r:${rnd(-20, 20).toFixed(0)}deg"><i></i><i></i><i></i></div>`, 600, k);
  efRelance(k, 'blesse');
  if (d > max * .22) efRelance($('#app'), 'ef-vignette');
}
// 7. héros K.O. : la carte se fissure
function effetKO(c) { const k = efCarte(c); if (k) animPose('<div class="ef-fissure"></div>', 900, k); }
// 10. esquive
function effetEsquive(c) { efRelance(efCarte(c), 'esquive'); SON.bruitage('rate'); }
// 11. entrée en combat : la scène arrive d'un éclat de lumière avec un léger zoom ; pour un boss, son bandeau
function effetEntree(boss, nom) {
  efRelance($('#scene'), 'ef-arrive');
  SON.bruitage('entree');
  if (!boss) return;
  const d = document.createElement('div'); d.className = 'ef-entree-boss';
  d.innerHTML = `<div class="ef-boss"><small>${esc(t('ef.boss'))}</small><b>${esc(nom)}</b></div>`;
  $('#scene').appendChild(d); setTimeout(() => d.remove(), 2600);
  setTimeout(() => SON.bruitage('unionImpact'), 350);
}
// 12. victoire : compteurs qui défilent, gerbe dorée au niveau gagné
function effetCompteur(el, fin, fmt) {
  if (!el) return; const t0 = performance.now(), dur = 700;
  const pas = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = fmt(Math.round(fin * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}
function effetNiveau(row) { if (!row) return; const r = row.getBoundingClientRect(), p = $('#panel').getBoundingClientRect(); animPose(`<div class="ef-niv"></div>`, 1200, row); efGerbe(12, 50, '#ffd77a', 16, { haut: true, ou: row }); }

/* ---------- États, bonus et malus ---------- */
// Deux cases fixes par héros et par monstre : bonus (dorée) et malus (violette). Une seule chose : son icône ;
// plusieurs : ▲ ou ▼ et leur nombre. Doigt maintenu sur une case : le détail, qui disparaît au relâchement.
// Les cases restent à leur place, vides, quand il n'y a rien : rien ne bouge dans l'interface.
const ST_ICO = {
  flamme: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3-1-5 1-8z"/>',
  flocon: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  saut: '<path d="M12 20V4M5 11l7-7 7 7"/>',
  oubli: '<path d="M4 12h16M12 4v16" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="9"/>',
  lune: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  aile: '<path d="M3 20c4-1 7-4 9-8 2 4 5 7 9 8M12 12V4"/>',
  eclair: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  voile: '<path d="M4 4h16v10c-3-2-5 2-8 0s-5 2-8 0z"/>',
};
const stIc = n => ST_ICO[n] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ST_ICO[n]}</svg>` : ic(n);
// listes [icône, nom, détail, classe] des bonus et des malus d'une unité
function statuts(u) {
  const H = [], M = [], n = v => v > 0 ? ' (' + t('st.actions', { n: v }) + ')' : '';
  if (u.isEnemy) {
    const d = MONSTRES[u.id];
    if (u.phase2) H.push(['sword', t('combat.fx.rage'), t('st.d.furie')]);
    if (u.charged) H.push(['eclair', t('st.charge'), t('st.d.charge')]);
    if (u.air) H.push(['aile', t('combat.air.court'), t('st.d.air')]);
    if (d.carapace && !u.broken) H.push(['shield', t('combat.carapace.court'), t('combat.carapace.titre')]);
    if (d.voile && !u.broken) H.push(['voile', t('combat.voile.court'), t('combat.voile.titre')]);
    if (u.dort) M.push(['lune', t('st.sommeil'), t('st.d.sommeil')]);
    return [H, M];
  }
  if (u.hp <= 0) return [H, M];
  if (u.courage > 0) H.push(['sword', t('combat.courage.court'), t('st.d.courage') + n(u.courage)]);
  if (u.rage > 0) H.push(['sword', t('combat.rage.court'), t('st.d.rage') + n(u.rage)]);
  if (u.enchant > 0) H.push(['star', t('combat.enchant.court'), t('st.d.enchant', { el: t('element.' + HEROS[u.id].el) }) + n(u.enchant)]);
  if (u.guard) H.push(['shield', t('st.garde'), t('st.d.garde')]);
  if (u.taunt) H.push(['shield', t('st.provoc'), t('st.d.provoc')]);
  if (B.wall === u) H.push(['shield', t('st.rempart'), t('st.d.rempart')]);
  if (u.esquive) H.push(['run', t('combat.esquive.court'), t('st.d.esquive')]);
  if (u.saut) H.push(['saut', t('combat.saut.court'), t('st.d.saut')]);
  if (u.poison) M.push(['drop', t('etat.poison.court'), t('st.d.poison'), 'poison']);
  if (u.brulure) M.push(['flamme', t('etat.brulure.court'), t('st.d.brulure'), 'brulure']);
  if (u.torpeur) M.push(['flocon', t('etat.torpeur.court'), t('st.d.torpeur') + n(u.torpeur), 'torpeur']);
  if (u.oubli > 0) M.push(['oubli', t('combat.oubli.court'), t('st.d.oubli') + n(u.oubli)]);
  return [H, M];
}
function stCase(l, sens) {
  if (!l.length) return `<em class="stc ${sens} vide"></em>`;
  const det = esc(l.map(x => x[1] + ' : ' + x[2]).join('\n'));
  if (l.length === 1) return `<em class="stc ${sens} ${l[0][3] || ''}" data-det="${det}">${stIc(l[0][0])}</em>`;
  return `<em class="stc ${sens} n" data-det="${det}">${sens === 'haut' ? '▲' : '▼'}${l.length}</em>`;
}
function casesStatut(u) { const [H, M] = statuts(u); return `<span class="stcs">${stCase(H, 'haut')}${stCase(M, 'bas')}</span>`; }
// détail au doigt maintenu, qui disparaît au relâchement
let stBulle = null;
function stFerme() { if (stBulle) { stBulle.remove(); stBulle = null; } }
document.addEventListener('pointerdown', ev => {
  const c = ev.target.closest && ev.target.closest('.stc[data-det]'); if (!c) return;
  stFerme(); ev.preventDefault(); ev.stopPropagation();
  const r = c.getBoundingClientRect(); stBulle = document.createElement('div'); stBulle.className = 'st-bulle';
  stBulle.innerHTML = c.dataset.det.split('\n').map(l => { const k = l.indexOf(' : '); return `<p><b>${esc(l.slice(0, k))}</b> ${esc(l.slice(k + 3))}</p>`; }).join('');
  document.body.appendChild(stBulle);
  const w = stBulle.offsetWidth, h = stBulle.offsetHeight;
  stBulle.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
  stBulle.style.top = (r.top - h - 8 > 6 ? r.top - h - 8 : r.bottom + 8) + 'px';
}, true);
document.addEventListener('pointerup', stFerme);
document.addEventListener('pointercancel', stFerme);
window.addEventListener('blur', stFerme);
document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('.stc')) ev.preventDefault(); });

// animation, une seule fois, quand un bonus, un malus ou un état arrive (héros : sur sa carte ; monstre : sur lui)
const EF_ETAT = { poison: '#b583e6', brulure: '#ff7d4a', torpeur: '#a8d8ff' };
function effetStatut(u, genre, el, couleur) {
  const c = couleur || (el ? ANIM_EL[el] : genre === 'haut' ? '#ffd77a' : genre === 'bas' ? '#b583e6' : genre === 'charge' ? '#8ff3ff' : genre === 'dort' ? '#a8c8ff' : EF_ETAT[genre]);
  let ou, x, y;
  if (u.isEnemy) { [x, y] = epos(u); y += 8; } else { ou = efCarte(u); if (!ou) return; x = 50; y = 55; }
  setTimeout(() => {
    if (!u.isEnemy) ou = efCarte(u) || ou;   // la carte a pu être redessinée
    let h = '';
    if (genre === 'haut' || genre === 'bas') {
      for (let i = 0; i < 3; i++) h += `<i style="left:${30 + i * 20}%;animation-delay:${i * 90}ms"></i>`;
      animPose(`<div class="ef-fleches ${genre}" style="--c:${c};left:${x}%;top:${y}%">${h}</div>`, 1100, ou);
      if (ou) animPose(`<div class="ef-lueur-carte" style="--c:${c}"></div>`, 900, ou);
      if (genre === 'bas') SON.bruitage('malus');
    } else if (genre === 'dort') {
      for (let i = 0; i < 3; i++) h += `<i style="animation-delay:${i * 260}ms;--dx:${8 + i * 9}px">z</i>`;
      animPose(`<div class="ef-zzz" style="left:${x}%;top:${y - 6}%">${h}</div>`, 1500, ou);
    } else if (genre === 'charge') {
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; h += `<i class="ap" style="--c:${c};--dx:${(Math.cos(a) * 60).toFixed(0)}px;--dy:${(Math.sin(a) * 50).toFixed(0)}px;--s:5px;--d:700ms"></i>`; }
      animPose(`<div class="apg ef-aspire" style="left:${x}%;top:${y}%">${h}</div>`, 900, ou);
    } else {
      // état reçu : une gerbe à sa couleur, une fois ; la pastille reste ensuite
      efGerbe(x, y, c, 26, { haut: genre !== 'torpeur', force: 1.3, ou });
      if (ou) animPose(`<div class="ef-lueur-carte" style="--c:${c}"></div>`, 900, ou);
      SON.bruitage('malus');
    }
  }, 40);
}
