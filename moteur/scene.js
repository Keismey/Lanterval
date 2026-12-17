/* Lanterval · la scène : décor, panorama, lueur de la lanterne, monstres en combat, chiffres de dégâts.
   Chaque image passe par sa fiche dans donnees/images.js : image définitive, sinon dessin provisoire, sinon cadre nommé. */

let SCENE = { id: null, pano: false, lueur: null };

// adresse d'une image de personnage ou de monstre (définitive ou provisoire)
function imgSrc(id) {
  const f = IMAGES[id];
  if (!f) return '';
  return f.fichier || SPRURL[f.provisoire] || '';
}
function ficheDe(perso) { return IMAGES['heros.' + perso] || IMAGES['pnj.' + perso] || null; }
// avatar d'un héros ou d'un personnage
function av(perso, size) {
  const f = ficheDe(perso);
  if (!f) return `<span class="av ${size || ''}"></span>`;
  if (f.portrait) return `<span class="av face ${size || ''}"><img alt="" src="${f.portrait}"></span>`;
  const face = /^f_/.test(f.provisoire || '');
  return `<span class="av ${face ? 'face' : ''} ${size || ''}"><img alt="" src="${SPRURL[f.provisoire] || ''}"></span>`;
}

// décor d'un lieu selon son état (fete, calme, sombre…)
function decorDuLieu(lieu) {
  const e = etatLieu(lieu), id = 'decor.' + lieu;
  return e && IMAGES[id + '.' + e] ? id + '.' + e : id;
}
function lueurDuLieu(lieu) {
  if (!IMAGES['decor.' + lieu] || !IMAGES['decor.' + lieu].lueur) return null;
  return etatLieu(lieu) === 'fete' ? 'forte' : 'faible';
}

function setDecor(id, o) {
  o = o || {};
  const avant = SCENE, box = $('#decor'), f = IMAGES[id] || {};
  // 1.0.3 : fondu entre deux images (décor ou panorama) ; un souvenir passe par un voile lumineux
  const souv = !!(f.souvenir || (avant && (IMAGES[avant.id] || {}).souvenir));
  const ancien = avant && avant.id !== id && box.children.length && !matchMedia('(prefers-reduced-motion:reduce)').matches
    ? [...box.children] : null;
  SCENE = { id, pano: !!o.pano, lueur: o.lueur || null };
  $('#scene').classList.toggle('pano', SCENE.pano);
  if (f.fichier) {
    box.innerHTML = (SCENE.pano ? `<img class="flou" alt="" src="${f.fichier}">` : '') +
      `<img class="${SCENE.pano ? 'large' : 'cover'}" alt="" src="${f.fichier}">` + (SCENE.lueur ? `<i class="lueur ${SCENE.lueur}"></i>` : '');
    const img = box.querySelector('img:last-of-type');
    if (img.complete) placerLueur(); else img.onload = placerLueur;
  } else if (DECORS_PROVISOIRES[f.provisoire]) {
    box.innerHTML = '<canvas id="cv"></canvas>';
    dessinerCanvas();
  } else {
    box.innerHTML = `<div class="cadre"><span>${esc(t('scene.image'))}</span><b>${esc(f.sujet || id)}</b></div>`;
  }
  finAmbiance(id, SCENE.pano);
  box.classList.toggle('souvenir', !!f.souvenir);
  if (ancien) {
    const v = document.createElement('div'); v.className = 'dec-avant' + (souv ? ' souv' : '');
    ancien.forEach(n => v.appendChild(n)); box.appendChild(v);
    box.classList.remove('dec-entre', 'dec-souv'); void box.offsetWidth; box.classList.add(souv ? 'dec-souv' : 'dec-entre');
    setTimeout(() => v.remove(), souv ? 1300 : 600);
  }
}
function dessinerCanvas() {
  const cv = $('#cv'), sc = $('#scene'); if (!cv) return;
  const bw = sc.clientWidth, bh = sc.clientHeight; if (!bw || !bh) return;
  const scale = Math.max(1, Math.round(Math.min(bh / 160, bw / 190))), W = Math.ceil(bw / scale), H = Math.ceil(bh / scale);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, W, H);
  DECORS_PROVISOIRES[(IMAGES[SCENE.id] || {}).provisoire](c, W, H);
}
// la lueur suit le cristal de la lanterne, quel que soit le cadrage de l'image
function placerLueur() {
  const l = $('#decor .lueur'), img = $('#decor img.cover'), f = IMAGES[SCENE.id];
  if (!l || !img || !img.naturalWidth || !f.lueur) return;
  const cw = img.clientWidth, ch = img.clientHeight, s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
  const x = (cw - img.naturalWidth * s) / 2 + f.lueur[0] * img.naturalWidth * s, y = (ch - img.naturalHeight * s) / 2 + f.lueur[1] * img.naturalHeight * s;
  l.style.left = x + 'px'; l.style.top = y + 'px'; l.style.setProperty('--r', Math.round(img.naturalWidth * s * .06) + 'px');
}
// le décor provisoire est-il affiché ? (petite étiquette en haut à droite)
function decorProvisoire() { return !(IMAGES[SCENE.id] || {}).fichier; }

let resizeT;
window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { dessinerCanvas(); placerLueur(); if (typeof B !== 'undefined' && B) bOverlay(); }, 60); });

const ovc = () => $('#ovc');
function lbl(titre, sous) { return `<div class="lbl glass"><b>${esc(titre)}</b>${sous ? `<span>${esc(sous)}</span>` : ''}</div>` + (decorProvisoire() ? `<div class="ph glass">${esc(t('scene.provisoire'))}</div>` : ''); }
function fx(xp, yp, text, cls) { const d = document.createElement('div'); d.className = 'fnum ' + (cls || ''); d.style.left = xp + '%'; d.style.top = yp + '%'; d.innerHTML = text; $('#fx').appendChild(d); setTimeout(() => d.remove(), 1000); if (cls === 'heal' && typeof B !== 'undefined' && B) effetSoinMonstre(xp, yp); }

/* ---------- Monstres à l'écran pendant un combat ---------- */
const PLACES = { 1: [[.5, .78]], 2: [[.3, .72], [.7, .78]], 3: [[.18, .7], [.5, .78], [.82, .7]] };
function poserMonstres(ennemis) {
  const n = ennemis.length;
  ennemis.forEach((e, i) => { [e.px, e.py] = PLACES[n][i]; });
  $('#units').innerHTML = ennemis.map((e, i) => {
    const f = IMAGES['monstre.' + e.id] || {};
    return `<div class="unit ${f.fichier ? '' : 'pix'} ${f.brume ? 'echo' : ''}" data-u="${i}" style="left:${e.px * 100}%;top:${e.py * 100}%;height:${MONSTRES[e.id].taille * 100}%"><img alt="" src="${imgSrc('monstre.' + e.id)}"></div>`;
  }).join('');
}
// un monstre en vol (capacité envol) monte au-dessus de sa place, sans sortir de l'écran ; son cadre d'infos reste en bas
function levee(e) { return e.air ? Math.max(0, Math.min(.22, e.py - MONSTRES[e.id].taille - .04)) : 0; }
function majMonstres() {
  if (!B) return;
  B.enemies.forEach((e, i) => {
    const el = document.querySelector(`.unit[data-u="${i}"]`); if (!el) return;
    const lv = levee(e), cle = 'monstre.' + e.id + (e.air && IMAGES['monstre.' + e.id + '.vol'] ? '.vol' : ''), img = el.querySelector('img');
    if (img && el.dataset.img !== cle) { el.dataset.img = cle; img.src = imgSrc(cle); el.classList.toggle('pix', !(IMAGES[cle] || {}).fichier); }
    el.style.top = ((e.py - lv) * 100).toFixed(1) + '%';
    el.style.setProperty('--lev', (lv / MONSTRES[e.id].taille * 100).toFixed(1) + '%');
    el.classList.toggle('vol', !!e.air);
    el.classList.toggle('mort', e.hp <= 0 && !e.dying);
    el.classList.toggle('mourant', !!e.dying && !e.finDiffere);
    el.classList.toggle('brise', !!e.broken);
    el.classList.toggle('charge', !!e.charged);
    el.classList.toggle('actif', B.cur === e);
    el.classList.toggle('rage', !!e.phase2 && e.hp > 0);
  });
}
// position du haut d'un monstre, en % de la scène (pour les chiffres de dégâts)
function epos(e) { return [e.px * 100, (e.py - levee(e) - MONSTRES[e.id].taille * .7) * 100]; }
async function hitFlash(u) {
  if (!u.isEnemy) { const c = document.querySelector(`.pcard[data-h="${u.id}"]`); if (c) { c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); } await wait(160); return; }
  const el = document.querySelector(`.unit[data-u="${B.enemies.indexOf(u)}"]`);
  if (el) { el.classList.remove('touche'); void el.offsetWidth; el.classList.add('touche'); }
  await wait(160);
}
