/* Lanterval · mise en scène de l'Union (attaque de toute l'équipe) : uniquement l'image et le son,
   les dégâts restent ceux de heroAct (combat.js). Style « Choc » choisi par Keismey (1.0.2) :
   voile sombre, flash, titre UNION, une entaille de la couleur de l'élément par coup, total des dégâts. */

const uCouleur = el => getComputedStyle(document.documentElement).getPropertyValue('--el-' + el).trim() || '#ffd77a';
// calque de l'Union, sous les chiffres de dégâts
function uCalque() {
  let c = $('#unionfx');
  if (!c) { c = document.createElement('div'); c.id = 'unionfx'; $('#ov').insertBefore(c, $('#fx')); }
  return c;
}
function uAjoute(html, duree) {
  const d = document.createElement('div'); d.innerHTML = html; const el = d.firstElementChild;
  uCalque().appendChild(el); if (duree) setTimeout(() => el.remove(), duree);
  return el;
}
function uSecoue(fort) {
  const s = $('#scene'); s.classList.remove('u-secoue', 'u-secoue2'); void s.offsetWidth; s.classList.add(fort ? 'u-secoue2' : 'u-secoue');
}
function uFlash(force) { uAjoute(`<i class="u-flash" style="--f:${force}"></i>`, 600); }

// avant les coups
async function unionDebut() {
  $('#scene').classList.add('u-on');
  uCalque().innerHTML = '';
  SON.bruitage('union'); uAjoute('<i class="u-voile"></i>');
  uFlash(.9); uSecoue();
  uAjoute(`<div class="u-titre"><b>${esc(t('combat.union'))}</b></div>`, 1100);
  await wait(650);
}

// après chaque coup d'un héros sur un monstre
async function unionCoup(h, e) {
  const [x, y] = epos(e), r = Math.round(rnd(-50, 50));
  uAjoute(`<i class="u-entaille" style="--c:${uCouleur(HEROS[h.id].el)};--r:${r}deg;left:${x}%;top:${y + 10}%"></i>`, 420);
  uSecoue();
  await wait(70);
}

// après tous les coups : le total
async function unionFin(total) {
  if (total > 0) {
    SON.bruitage('unionImpact'); uFlash(.5); uSecoue(true);
    uAjoute(`<div class="u-total"><span>${esc(t('combat.union'))}</span><b>${total.toLocaleString(LANG)}</b></div>`, 1500);
    await wait(1100);
  }
  const v = $('#scene .u-voile'); if (v) v.classList.add('part');
  await wait(250);
  $('#scene').classList.remove('u-on', 'u-secoue', 'u-secoue2');
  uCalque().innerHTML = '';
}
