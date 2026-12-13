/* Lanterval · mise en scène de l'Union (attaque de toute l'équipe) : uniquement l'image et le son,
   les dégâts restent ceux de heroAct (combat.js). Trois styles à comparer : 'choc', 'cutin', 'lanterne'
   (?union=choc|cutin|lanterne dans l'adresse, pour l'essai). */

const UNION_STYLES = ['actuel', 'choc', 'cutin', 'lanterne'];
let UNION_STYLE = (location.search.match(/[?&]union=(\w+)/) || [])[1];
if (!UNION_STYLES.includes(UNION_STYLE)) UNION_STYLE = 'lanterne';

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
function uFlash(couleur, force) { uAjoute(`<i class="u-flash" style="--c:${couleur || '#fff'};--f:${force || .85}"></i>`, 600); }
const uImg = h => { const f = ficheDe(h.id) || {}; return f.fichier || f.portrait || SPRURL[f.provisoire] || ''; };
const uFace = h => { const f = ficheDe(h.id) || {}; return f.portrait || f.fichier || SPRURL[f.provisoire] || ''; };
// centre des monstres encore debout, en % de la scène
function uCentre(ennemis) {
  const xs = ennemis.map(e => epos(e)), n = xs.length || 1;
  return [xs.reduce((a, p) => a + p[0], 0) / n, xs.reduce((a, p) => a + p[1], 0) / n + 8];
}

// avant les coups
async function unionDebut(heros, ennemis) {
  if (UNION_STYLE === 'actuel') { SON.bruitage('union'); await wait(450); return; }
  const sc = $('#scene'); sc.classList.add('u-on', 'u-' + UNION_STYLE);
  uCalque().innerHTML = '';
  if (UNION_STYLE === 'choc') {
    SON.bruitage('union'); uAjoute('<i class="u-voile"></i>');
    uFlash('#fff', .9); uSecoue();
    uAjoute(`<div class="u-titre"><b>${esc(t('combat.union'))}</b></div>`, 1100);
    await wait(650);
  }
  if (UNION_STYLE === 'cutin') {
    uAjoute('<i class="u-voile"></i>'); uAjoute('<i class="u-bande haut"></i>'); uAjoute('<i class="u-bande bas"></i>');
    SON.bruitage('unionCharge');
    for (const [i, h] of heros.entries()) {
      const c = uCouleur(HEROS[h.id].el);
      uAjoute(`<div class="u-cut ${i % 2 ? 'g' : 'd'}" style="--c:${c};top:${12 + i * (72 / heros.length)}%;height:${72 / heros.length + 4}%"><span class="u-cut-fond"></span><img alt="" src="${uFace(h)}"><b>${esc(nomH(h))}</b></div>`, 1250 + (heros.length - i) * 230);
      SON.bruitage('cutin');
      await wait(230);
    }
    await wait(250);
    uFlash('#fff', .9); uSecoue(); SON.bruitage('union');
    uAjoute(`<div class="u-titre"><b>${esc(t('combat.union'))}</b></div>`, 1100);
    await wait(700);
  }
  if (UNION_STYLE === 'lanterne') {
    uAjoute('<i class="u-voile fort"></i>');
    const [cx, cy] = uCentre(ennemis);
    SON.bruitage('unionCharge');
    heros.forEach((h, i) => {
      const x0 = (i + .5) / heros.length * 100;
      uAjoute(`<i class="u-orbe" style="--c:${uCouleur(HEROS[h.id].el)};--x0:${x0}%;--x1:${cx}%;--y1:${cy}%;animation-delay:${i * 90}ms"><img alt="" src="${uFace(h)}"></i>`, 1600);
    });
    await wait(900 + heros.length * 90);
    uAjoute(`<i class="u-coeur" style="left:${cx}%;top:${cy}%"></i>`, 1400);
    await wait(420);   // le temps suspendu, avant l'éclat
    uFlash('#fff7d6', .8); uSecoue(true); SON.bruitage('unionImpact');
    uAjoute(`<i class="u-onde" style="left:${cx}%;top:${cy}%"></i>`, 900);
    uAjoute(`<i class="u-onde d2" style="left:${cx}%;top:${cy}%"></i>`, 1100);
    uAjoute(`<i class="u-rayons" style="left:${cx}%;top:${cy}%"></i>`, 1100);
    await wait(260);
  }
}

// après chaque coup d'un héros sur un monstre
async function unionCoup(h, e) {
  if (UNION_STYLE === 'actuel') { await wait(110); return; }
  const [x, y] = epos(e), c = uCouleur(HEROS[h.id].el);
  if (UNION_STYLE === 'lanterne') { uAjoute(`<i class="u-etincelle" style="--c:${c};left:${x}%;top:${y + 8}%"></i>`, 500); await wait(30); return; }
  const r = Math.round(rnd(-50, 50));
  uAjoute(`<i class="u-entaille" style="--c:${c};--r:${r}deg;left:${x}%;top:${y + 10}%"></i>`, 420);
  uSecoue();
  await wait(70);
}

// après tous les coups : le total
async function unionFin(total) {
  if (UNION_STYLE === 'actuel') { await wait(200); return; }
  const sc = $('#scene');
  if (total > 0) {
    SON.bruitage(UNION_STYLE === 'lanterne' ? 'palier' : 'unionImpact');
    if (UNION_STYLE !== 'lanterne') { uFlash('#fff', .5); uSecoue(true); }
    uAjoute(`<div class="u-total"><span>${esc(t('combat.union'))}</span><b>${total.toLocaleString(LANG)}</b></div>`, 1500);
    await wait(1100);
  }
  $('#scene .u-voile') && $('#scene .u-voile').classList.add('part');
  document.querySelectorAll('#scene .u-bande').forEach(b => b.classList.add('part'));
  await wait(250);
  sc.classList.remove('u-on', 'u-' + UNION_STYLE, 'u-secoue', 'u-secoue2');
  uCalque().innerHTML = '';
}
