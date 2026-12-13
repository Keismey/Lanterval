/* Lanterval · animations des coups et des soins (image et son seulement, rien sur les dégâts).
   heroAct (combat.js) note dans B.anim le genre du coup : 'lame' (Attaque, avec l'arme), 'phys' (technique physique),
   'mag' (sort) et son élément ; strike appelle animCoup juste avant le chiffre de dégâts.
   Chaque élément a ses particules : Lame étincelles, Terre éclats de roche, Feu braises, Eau gouttes, Vent tourbillon.
   Soins : particules qui montent sur la carte du héros, vertes pour les PV, bleues pour les PP. */

const ANIM_EL = { L: '#e6ecf5', T: '#d6a457', F: '#ff7d4a', E: '#55b8ff', V: '#8fe0a8' };
function animCalque() {
  let c = $('#animfx');
  if (!c) { c = document.createElement('div'); c.id = 'animfx'; $('#ov').insertBefore(c, $('#fx')); }
  return c;
}
function animPose(html, duree, ou) {
  const d = document.createElement('div'); d.innerHTML = html; const el = d.firstElementChild;
  (ou || animCalque()).appendChild(el); setTimeout(() => el.remove(), duree);
  return el;
}
// une gerbe de particules de l'élément, en % de la scène
function animParticules(x, y, el, n, force) {
  const c = ANIM_EL[el] || ANIM_EL.L;
  let h = '';
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = (30 + Math.random() * 60) * (force || 1);
    let dx = Math.cos(a) * r, dy = Math.sin(a) * r * .7;
    if (el === 'F') dy = -Math.abs(dy) - 30 - Math.random() * 40;        // les braises montent
    if (el === 'T' || el === 'E') dy = Math.abs(dy) * .6 + 20;            // la roche et l'eau retombent
    const s = 3 + Math.random() * (el === 'T' ? 7 : 5), d = 380 + Math.random() * 320;
    h += `<i class="ap ap-${el}" style="--c:${c};--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--s:${s.toFixed(1)}px;--d:${d.toFixed(0)}ms;--r:${(Math.random() * 360).toFixed(0)}deg"></i>`;
  }
  animPose(`<div class="apg" style="left:${x}%;top:${y}%">${h}</div>`, 800);
}
function animSecoue() { const s = $('#scene'); s.classList.remove('a-secoue'); void s.offsetWidth; s.classList.add('a-secoue'); }

// juste avant le chiffre de dégâts d'un héros sur un monstre
async function animCoup(e) {
  const a = B && B.anim; if (!a || B.inUnion) return;
  const [x, y0] = epos(e), y = y0 + 9, el = a.el || 'L', c = ANIM_EL[el] || ANIM_EL.L;
  if (a.genre === 'lame') {
    const r = Math.round(rnd(-35, -15));
    animPose(`<i class="a-lame" style="--c:${c};--r:${r}deg;left:${x}%;top:${y}%"></i>`, 380);
    animPose(`<i class="a-lame l2" style="--c:${c};--r:${r + 70}deg;left:${x}%;top:${y}%"></i>`, 420);
    SON.bruitage('lame');
    await wait(90);
    animParticules(x, y, el, 8, .7);
  } else if (a.genre === 'phys') {
    // un impact, pas une entaille : éclat en étoile de la couleur de l'élément, cœur blanc, onde de choc
    animPose(`<i class="a-phys" style="--c:${c};left:${x}%;top:${y}%"></i>`, 420);
    animPose(`<i class="a-phys coeur" style="left:${x}%;top:${y}%"></i>`, 300);
    animPose(`<i class="a-choc" style="--c:${c};left:${x}%;top:${y}%"></i>`, 500);
    animSecoue(); animParticules(x, y, el, 16, 1.1);
    await wait(90);
  } else if (a.genre === 'mag') {
    animPose(`<i class="a-cercle" style="--c:${c};left:${x}%;top:${(e.py * 100 - 2).toFixed(1)}%"></i>`, 900);
    SON.bruitage('sort');
    await wait(260);
    animPose(`<i class="a-colonne" style="--c:${c};left:${x}%;top:${(e.py * 100).toFixed(1)}%"></i>`, 600);
    animPose(`<i class="a-eclat" style="--c:${c};left:${x}%;top:${y}%"></i>`, 520);
    animParticules(x, y, el, 14, 1);
    await wait(60);
  }
}

// particules de soin sur la carte d'un héros : vert pour les PV, bleu pour les PP
function animSoin(h, pp) {
  const c = document.querySelector(`.pcard[data-h="${h.id}"]`); if (!c) return;
  let s = '';
  for (let i = 0; i < 14; i++) {
    const x = 8 + Math.random() * 84, d = 700 + Math.random() * 500, dl = Math.random() * 350, z = 4 + Math.random() * 5;
    s += `<i style="left:${x.toFixed(0)}%;--d:${d.toFixed(0)}ms;--dl:${dl.toFixed(0)}ms;--s:${z.toFixed(1)}px;--dx:${(Math.random() * 20 - 10).toFixed(0)}px"></i>`;
  }
  animPose(`<div class="soinfx ${pp ? 'pp' : 'pv'}">${s}<b></b></div>`, 1300, c);
}
