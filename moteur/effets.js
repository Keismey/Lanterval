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

// 1. garde brisée : une bulle de garde dorée apparaît autour du monstre, se fissure et vole en éclats de verre
function effetBrise(e) {
  const [x, y] = epos(e), u = efUnit(e), taille = Math.round(Math.max(90, Math.min(190, (u ? u.offsetHeight : 120) * .9)));
  let h = '';
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + rnd(-.15, .15), r0 = taille / 2, r = r0 + rnd(30, 70);
    h += `<i class="ef-eclat" style="--x0:${(Math.cos(a) * r0 * .8).toFixed(0)}px;--y0:${(Math.sin(a) * r0 * .8).toFixed(0)}px;--dx:${(Math.cos(a) * r).toFixed(0)}px;--dy:${(Math.sin(a) * r).toFixed(0)}px;--r:${rnd(-260, 260).toFixed(0)}deg;--s:${rnd(10, 20).toFixed(0)}px"></i>`;
  }
  animPose(`<div class="ef-bouclier" style="left:${x}%;top:${y + 12}%;--t:${taille}px"><b></b><svg viewBox="0 0 100 100"><path d="M50 50 L22 14 M50 50 L86 30 M50 50 L70 92 M50 50 L10 62 M50 50 L48 0 M22 14 L8 22 M86 30 L96 46 M70 92 L54 98"/></svg>${h}</div>`, 1100);
  animPose(`<div class="ef-brise-txt" style="left:${x}%;top:${y - 2}%">${esc(t('combat.fx.brise'))}</div>`, 1150);
}
// 2. mort : flash blanc puis dissolution vers le haut
function effetMort(e) {
  const u = efUnit(e); if (u) u.classList.add('dissout');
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
// 13. trésor trouvé en exploration
function effetTresor() {
  animPose(`<div class="ef-tresor"><span>${ic('bag')}</span></div>`, 1300);
  efGerbe(50, 45, '#ffd77a', 22, { force: 1.3 });
}
