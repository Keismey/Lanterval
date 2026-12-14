/* Lanterval · les combats : tours selon la vitesse, faiblesses et garde, Union, enchaînement, mode auto.
   Les monstres et leurs capacités sont dans donnees/monstres.js, les techniques dans donnees/heros.js. */

const DEFAITE = { defaite: true };   // lancé quand toute l'équipe est à terre (voir run dans jeu.js)

const aliveE = () => B.enemies.filter(e => e.hp > 0), aliveH = () => B.team.filter(h => h.hp > 0), units = () => [...aliveH(), ...aliveE()];
const spd = u => u.isEnemy ? u.spd : B.st[u.id].spd;
const hs = h => B.st[h.id];
const nomH = h => t('parle.' + h.id);
const vignette = u => { if (u.isEnemy) return imgSrc('monstre.' + u.id); const f = ficheDe(u.id) || {}; return f.portrait || f.fichier || SPRURL[f.provisoire] || ''; };
const nomsEnnemis = () => B.enemies.map(e => e.name).join(', ');

// ordre des prochains tours (frise en haut de l'écran)
function predict(n) {
  const u = units().map(x => ({ u: x, t: x.next, rec: !!x.broken, chg: !!x.charged })), out = [];
  for (let i = 0; i < n && u.length; i++) {
    u.sort((a, b) => a.t - b.t || (a.u.isEnemy ? 1 : 0) - (b.u.isEnemy ? 1 : 0));
    const x = u[0]; out.push({ u: x.u, rec: x.rec, chg: x.chg && !x.rec }); x.rec = false; x.chg = false; x.t += 100 / spd(x.u);
  }
  return out;
}
function elChips(e) {
  const b = best(e.id); let s = '';
  for (const el of e.weak) s += b.weak.includes(el) ? elChip(el) : `<span class="elc unk" title="${esc(t('combat.inconnue'))}">?</span>`;
  for (const el of b.res.filter(x => e.res.includes(x))) s += `<span class="elc ${el} res" title="${esc(t('combat.resiste.titre', { el: t('element.' + el) }))}">${el}</span>`;
  return s;
}
const chaine = () => B.streak > 0 ? (1 + .15 * Math.min(B.streak, 3)).toFixed(2) : null;
function bOverlay() {
  if (!B) return;
  const tl = predict(9); let prevH = false;
  const chips = tl.map((p, i) => {
    const ch = !p.u.isEnemy && prevH && i > 0; prevH = !p.u.isEnemy && !p.rec;
    return `<span class="chipw ${ch ? 'ch' : ''}" title="${esc(p.u.isEnemy ? p.u.name : nomH(p.u))}"><span class="chip ${p.u.isEnemy ? 'e' : 'h'} ${!p.u.isEnemy && (ficheDe(p.u.id) || {}).portrait ? 'face' : ''} ${i === 0 ? 'now' : ''}"><img alt="" src="${vignette(p.u)}"></span>${p.rec ? '<i class="rec">KO</i>' : p.chg ? '<i class="chg">!</i>' : ''}</span>`;
  }).join('');
  const m = chaine();
  const ei = B.enemies.map((e, i) => e.hp <= 0 && !e.finDiffere ? '' : `<div class="einfo glass ${B.targeting ? 'tg' : ''} ${B.enemies.length === 1 ? 'seul' : ''}" data-ei="${i}" style="left:${e.px * 100}%;top:${(e.py * 100 + 1.5).toFixed(1)}%">
    <div class="nm">${esc(e.name)}</div><div class="bar ${e.hp / e.mhp < .3 ? 'low' : ''}"><i style="width:${e.hp / e.mhp * 100}%"></i></div>
    <div class="erow">${e.broken ? `<span class="brk">${esc(t('combat.brise.court'))}</span>` : `<span class="shield" title="${esc(t('combat.garde.titre'))}">${MONSTRES[e.id].intouchable ? '∞' : e.shield}</span>`}${elChips(e)}${e.cristal !== undefined ? `<span class="zz">${esc(t('combat.cristal.' + cristalDe(e).c))}</span>` : ''}</div>${casesStatut(e)}</div>`).join('');
  ovc().innerHTML = `<div class="tl glass"><span class="tll">${esc(t('combat.tours'))}</span>${chips}</div>
   <div class="bmeta">${B.team.length > 1 ? `<span class="glass pips">${esc(t('combat.union'))} ${[0, 1, 2].map(i => `<b class="${B.union > i ? 'on' : ''}"></b>`).join('')}</span>` : ''}${m ? `<span class="glass chain">${esc(t('combat.chaine', { m }))}</span>` : ''}${B.sceau > 0 ? `<span class="glass chain">${esc(t('combat.sceau.reste', { n: B.sceau }))}</span>` : ''}${B.auto ? `<span class="glass autoflag">${esc(t('combat.auto'))}</span>` : ''}</div>${ei}`;
  majMonstres(); finBarres(); finMeta();
}
function bCards() {
  const el = $('#pcards'); if (!el) return;
  el.innerHTML = B.team.map(h => {
    const s = hs(h);
    return `<div class="pcard ${B.cur === h ? 'act' : ''} ${h.hp <= 0 ? 'ko' : ''}" data-h="${h.id}">${casesStatut(h)}<div class="pc-top">${av(h.id, 'sm')}<div class="pc-n"><b>${esc(nomH(h))}</b><span>${esc(t('classe.' + h.job))}</span></div></div>
   <div class="bar ${h.hp / s.hp < .3 ? 'low' : ''}"><i style="width:${h.hp / s.hp * 100}%"></i></div><div class="pc-v"><span>${esc(t('stat.hp'))}</span><b>${h.hp}/${s.hp}</b></div>
   <div class="bar pp"><i style="width:${h.pp / s.pp * 100}%"></i></div><div class="pc-v"><span>${esc(t('stat.pp'))}</span><b>${h.pp}/${s.pp}</b></div></div>`;
  }).join('') + (B.team.length < 3 ? Array(3 - B.team.length).fill(`<div class="pcard empty">${esc(t('combat.vide'))}</div>`).join('') : '');
  el.classList.toggle('n4', B.team.length === 4); el.classList.toggle('n5', B.team.length > 4);
  hud(); finBarres();
}
function bMsg(texte) { const m = $('#bmsg'); if (m) m.innerHTML = texte; }
function bDraw() { bOverlay(); bCards(); }
function menu(opts, list) { return new Promise(res => { const el = $('#bcmd'); if (!el) return; el.className = 'cmds' + (list ? ' list' : ''); el.innerHTML = btns(opts); bind(el, opts, res); }); }
const retourOpt = v => ({ k: v, ic: 'back', label: esc(t('retour')), cls: 'ghost' });
function pickEnemy() {
  return new Promise(res => {
    const al = aliveE(); B.targeting = true; bOverlay();
    const done = v => { B.targeting = false; B.pick = null; bOverlay(); res(v); };
    B.pick = i => done(B.enemies[i]);
    const opts = al.map(e => ({ k: B.enemies.indexOf(e), img: vignette(e), label: esc(e.name), sub: esc(t('combat.pv', { hp: e.hp, max: e.mhp }) + ' · ' + (e.broken ? t('combat.garde.brisee') : t('combat.garde', { n: e.shield }))) }));
    opts.push(retourOpt(-1));
    const el = $('#bcmd'); el.className = 'cmds list'; el.innerHTML = btns(opts); bind(el, opts, k => done(k < 0 ? null : B.enemies[k]));
  });
}
function pickAlly(quoi) {
  bMsg(quoi);
  const opts = B.team.map((h, i) => ({ k: i, img: vignette(h), label: esc(nomH(h)), sub: esc(t('combat.pv', { hp: h.hp, max: hs(h).hp }) + ' · ' + h.pp + ' ' + t('stat.pp')), dis: h.hp <= 0 }));
  opts.push(retourOpt(-1));
  return menu(opts, true).then(k => k < 0 ? null : B.team[k]);
}
function pickItem() {
  const opts = Object.keys(OBJETS).filter(k => S.inv[k] > 0).map(k => ({ k, ic: OBJETS[k].el ? 'spark' : 'heart', cls: OBJETS[k].el ? 'el-' + OBJETS[k].el : '', label: esc(t('objet.' + k)), sub: esc(`${t('objet.' + k + '.desc')} · ×${S.inv[k]}`) }));
  opts.push(retourOpt(null));
  return menu(opts, true);
}
document.addEventListener('click', e => { const x = e.target.closest('#ov [data-ei]'); if (x && B && B.pick) B.pick(+x.dataset.ei); });

/* ---------- Déroulé d'un combat ---------- */
// o : { zone, canFlee, quest, boss, equipe, perdu, invitee }. Renvoie 'win', 'fled' ou 'perdu' (combat perdu d'avance) ;
// lance DEFAITE si l'équipe tombe dans un combat normal. equipe : ids des seuls héros qui se battent ;
// invitee : un personnage (Hilde) qui se bat avec l'équipe le temps du combat, au niveau de Kael, sans gagner d'expérience.
// Varen (drapeau varen, acte 4) se bat ainsi sur l'Escalier de brume jusqu'au Sans-Nom (drapeau varenreste : il tient
// l'Escalier avec Aldric), sauf dans les duels (equipe) ; ailleurs, seulement là où une quête l'invite (le cerf-volant).
async function battle(ids, o) {
  const t0 = S.st.time, cnt = {}, vus = {};
  // état de l'équipe et du sac au début du combat (pour réessayer un boss)
  const depart = {}, sac = { ...S.inv };
  for (const h of team()) depart[h.id] = { hp: h.hp, pp: h.pp };
  S.st.fights++; if (o.quest) S.st.qfights++;
  ids.forEach(id => { cnt[id] = (cnt[id] || 0) + 1; seen(id); });
  const T = o.equipe ? team().filter(h => o.equipe.includes(h.id)) : team();
  if (o.invitee) T.push(mkInvite(o.invitee));
  else if (S.f.varen && !S.f.varenreste && !o.equipe && lieuActuel() === 'escalier') T.push(mkInvite('varen'));
  finCombatDebut();
  B = { zone: o.zone, canFlee: o.canFlee !== false, boss: !!o.boss, quest: !!o.quest, perdu: !!o.perdu, union: 0, streak: 0, turns: 0, cur: null, targeting: false, team: T, st: {}, auto: false, wall: null, sceau: 0, dernier: {},
    enemies: ids.map(id => {
      vus[id] = (vus[id] || 0) + 1;
      return mkEnnemi(id, cnt[id] > 1 ? (existe(`monstre.${id}.court`) ? t(`monstre.${id}.court`) : t('monstre.' + id)) + ' ' + 'ABC'[vus[id] - 1] : t('monstre.' + id));
    }) };
  B.autoOk = !B.boss && !B.quest; if (!B.autoOk) S.auto = false;
  for (const h of T) { B.st[h.id] = stats(h); h.guard = h.taunt = false; }
  // Œil du traqueur : faiblesses et résistances de chaque monstre connues dès le début
  if (T.some(h => h.eq.acc && EQUIPEMENT[h.eq.acc].traqueur)) for (const e of B.enemies) revealAll(e.id);
  for (const u of units()) u.next = 100 / spd(u) * rnd(.25, 1);
  // Talisman de l'écho : son porteur agit le premier, et sa première technique ne coûte pas de PP
  for (const h of T) if (h.eq.acc && EQUIPEMENT[h.eq.acc].echo) { h.next = 0; h.echoLibre = true; }
  $('#app').classList.add('inb'); SON.combat(ids, o);
  setDecor(decorDuLieu(o.zone || lieuActuel()));
  poserMonstres(B.enemies);
  // bandeau de boss : seulement le boss (le plus gros PV), pas ses renforts ; un nom en double n'est écrit qu'une fois
  const pvMax = Math.max(...B.enemies.map(e => e.mhp));
  effetEntree(B.boss, [...new Set(B.enemies.filter(e => e.mhp === pvMax).map(e => t('monstre.' + e.id)))].join(', '));
  $('#panel').innerHTML = `<div class="pcards" id="pcards"></div><div class="msgline" id="bmsg"></div><div class="cmds" id="bcmd"></div>`;
  bDraw();
  bMsg(o.perdu ? tx('combat.ecrasant') : o.boss ? tx('combat.boss') : esc(t('combat.debut', { noms: nomsEnnemis() })));
  if (!S.f.tuto) { S.f.tuto = true; await openHelp(true); }
  await wait(600);
  while (true) {
    // un monstre avec fin (Aldric) s'arrête sous ce seuil de PV : le combat s'achève sur une scène
    for (const e of aliveE()) { const f = MONSTRES[e.id].fin; if (f && e.hp <= e.mhp * f) { e.hp = 0; B.cur = null; bDraw(); bMsg(tx(`monstre.${e.id}.fin`, { nom: e.name })); await wait(1600); } }
    if (!aliveE().length || !aliveH().length) break;
    await phaseDeux();
    const u = units().sort((a, b) => a.next - b.next || (a.isEnemy ? 1 : 0) - (b.isEnemy ? 1 : 0))[0];
    B.cur = u; B.turns++; bDraw();
    if (u.isEnemy) {
      if (u.broken) { u.broken = false; u.shield = u.mshield; bMsg(esc(t('combat.releve', { nom: u.name }))); u.next += 100 / u.spd; await wait(750); continue; }
      B.streak = 0;
      const w = await enemyAct(u); u.next += 100 / u.spd * w;
      if (B.sceau > 0) B.sceau--;
      await tournerCristal(u);
    } else {
      u.guard = false; u.taunt = false; if (B.wall === u) B.wall = null;
      // poison : perd une part de ses PV ; torpeur : peut passer son tour
      if (u.poison) { const v = Math.min(u.hp - 1, Math.max(1, Math.round(hs(u).hp * POISON))); if (v > 0) { u.hp -= v; bCards(); heroFx(u, v, ''); bMsg(tx('combat.poison', { nom: nomH(u), n: v })); await wait(550); } }
      if (u.torpeur > 0) {
        u.torpeur--;
        if (Math.random() < .5) { bMsg(tx('combat.torpeur', { nom: nomH(u) })); bCards(); await wait(650); u.next += 100 / hs(u).spd; continue; }
        if (!u.torpeur) bCards();
      }
      if (u.saut) { const w = await atterrir(u); u.next += 100 / hs(u).spd * w; continue; }
      let a = null;
      if (S.auto && B.autoOk) {
        const low = aliveH().find(h => h.hp / hs(h).hp < .3);
        if (low) { S.auto = false; B.auto = false; bOverlay(); bMsg(tx('combat.auto.coupe', { nom: nomH(low) })); await wait(500); }
        else {
          B.auto = true; S.st.autoTurns++; bOverlay(); bMsg(esc(t('combat.auto.tour', { nom: nomH(u) })));
          menu([{ k: 'stop', ic: 'x', label: esc(t('combat.auto.arreter')), sub: esc(t('combat.auto.arreter.sous')), cls: 'wide' }], true).then(k => { if (k === 'stop' && B) { S.auto = false; B.auto = false; bOverlay(); bMsg(esc(t('combat.auto.arrete'))); } });
          await wait(300); a = { type: 'skill', sk: 'attaque', t: pick(aliveE()) };
        }
      }
      if (!a) { B.auto = false; bOverlay(); const m = chaine(); bMsg(tx('combat.atoi', { nom: nomH(u), classe: t('classe.' + u.job) }) + (m ? ' ' + tx('combat.atoi.chaine', { m }) : '')); a = await heroCommand(u); }
      if (a.type === 'auto') { S.auto = true; B.auto = true; S.st.autoTurns++; bOverlay(); a = { type: 'skill', sk: 'attaque', t: pick(aliveE()) }; }
      const w = await heroAct(u, a);
      if (w === 'fled') { S.st.fights--; logR('journal.log.fuite', { noms: nomsEnnemis() }); finCombat(); return 'fled'; }
      u.next += 100 / hs(u).spd * w;
      if (u.oubli > 0) u.oubli--;
    }
  }
  B.cur = null; bDraw();
  if (!aliveH().length && B.perdu) {
    bMsg(tx('combat.perdu')); await wait(1600); logR('journal.log.perdu', { noms: nomsEnnemis() });
    for (const h of B.team) h.hp = 1;
    finCombat(); return 'perdu';
  }
  // boss perdu : on peut le réessayer tout de suite, avec l'équipe et le sac du début du combat
  if (!aliveH().length && B.boss && !o.sansReprise) {
    SON.musique(null); SON.jingle('defaite'); bMsg(tx('combat.defaite.boss')); await wait(900);
    const k = await menu([{ k: 'oui', ic: 'run', label: esc(t('combat.reessayer')), sub: esc(t('combat.reessayer.sous')), cls: 'main wide' }, { k: 'non', ic: 'back', label: esc(t('combat.abandonner')), sub: esc(t('combat.abandonner.sous')), cls: 'ghost wide' }], true);
    logR('journal.log.defaite', { noms: nomsEnnemis() }); finCombat();
    if (k === 'oui') {
      S.st.reprises = (S.st.reprises || 0) + 1; S.st.fights--; if (o.quest) S.st.qfights--;
      for (const h of team()) { const x = depart[h.id]; if (x) { h.hp = x.hp; h.pp = x.pp; } }
      S.inv = { ...sac };
      return battle(ids, o);
    }
    throw { ...DEFAITE, boss: true };
  }
  if (!aliveH().length) { SON.musique(null); SON.jingle('defaite'); bMsg(esc(t('combat.defaite'))); await wait(1100); logR('journal.log.defaite', { noms: nomsEnnemis() }); finCombat(); throw DEFAITE; }
  const xp = B.enemies.reduce((a, e) => a + e.xp, 0), gold = B.enemies.reduce((a, e) => a + e.gold, 0);
  S.gold += gold;
  for (const e of B.enemies) S.codex[e.id].kills++;
  for (const h of B.team) if (h.hp <= 0) h.hp = 1;
  const avant = team().map(h => ({ h, lvl: h.lvl, xp: h.xp })), wasAuto = S.auto && B.autoOk;
  gainXP(xp);
  logR(o.boss ? 'journal.log.boss' : o.quest ? 'journal.log.combat.quete' : 'journal.log.combat', { noms: nomsEnnemis(), tours: B.turns, duree: fmt(S.st.time - t0), auto: wasAuto ? ' ' + t('journal.auto') : '' });
  await ecranVictoire(xp, gold, avant);
  finCombat();
  return 'win';
}
// fin d'un combat gagné : l'XP et l'or gagnés, la barre d'XP de chaque héros, les niveaux ; un appui pour continuer
async function ecranVictoire(xp, gold, avant) {
  const pc = (x, lvl) => Math.min(100, x / need(lvl) * 100).toFixed(1);
  $('#panel').innerHTML = `<div class="vict"><div class="ptitle">${esc(t('combat.victoire.titre'))}</div>
    <div class="vgain"><span class="pill">${esc(t('combat.victoire.xp', { xp }))}</span><span class="pill or">${esc(t('combat.victoire.or', { or: gold }))}</span></div>
    <div class="vrows">${avant.map(({ h, lvl, xp: x0 }) => `<div class="vrow" data-h="${h.id}">${av(h.id, 'sm')}<div class="vn"><b>${esc(nomH(h))}</b><span class="vlv">${esc(t('combat.victoire.niv', { n: lvl }))}</span></div>
      <div class="vx"><div class="xtrack"><i style="width:${pc(x0, lvl)}%"></i></div><span class="vup"></span></div></div>`).join('')}</div></div>
    <div class="cmds" id="bcmd"></div>`;
  hud(); SON.musique(null); SON.jingle('victoire');
  const [px, po] = document.querySelectorAll('.vgain .pill');
  effetCompteur(px, xp, n => t('combat.victoire.xp', { xp: n })); effetCompteur(po, gold, n => t('combat.victoire.or', { or: n }));
  const choix = menu([{ k: 1, ic: 'run', label: esc(t('continuer')), cls: 'wide main' }]);
  // les barres se remplissent ; un niveau gagné remplit la barre, puis elle repart du nouveau niveau
  await wait(250);
  for (const { h, lvl } of avant) {
    const row = document.querySelector(`.vrow[data-h="${h.id}"]`); if (!row) continue;
    const bar = row.querySelector('.xtrack>i');
    if (h.lvl === lvl) { bar.style.width = pc(h.xp, h.lvl) + '%'; continue; }
    bar.style.width = '100%';
    setTimeout(() => { SON.bruitage('niveau'); row.classList.add('up'); effetNiveau(row); row.querySelector('.vlv').textContent = t('combat.victoire.niv', { n: h.lvl }); row.querySelector('.vup').textContent = t('combat.victoire.up', { n: h.lvl }); bar.style.transition = 'none'; bar.style.width = '0%'; void bar.offsetWidth; bar.style.transition = ''; bar.style.width = pc(h.xp, h.lvl) + '%'; }, 650);
  }
  await choix;
}
function mkEnnemi(id, nom) {
  // mode Histoire : PV −25 %, Attaque −25 %
  // Échos : leur force suit le niveau de l'équipe (voir forceEcho), en partie+ comme après la fin
  const d = MONSTRES[id], fp = forcePlus(), h = S.histoire ? HISTOIRE : 1, k = d.echo ? forceEcho() : 1, pv = Math.round(d.pv * k * (d.echo && S.echosDur ? ECHO_DUR : 1) * h);
  const e = { id, isEnemy: true, name: nom, hp: pv, mhp: pv, atk: Math.round(d.atk * k * h), def: Math.round(d.def * k), spd: d.vit, shield: d.garde, mshield: d.garde, weak: d.faible, res: d.resiste,
    xp: Math.round(d.xp * fp), gold: Math.round(d.or * fp), broken: false, charged: false, cnt: 0, dort: false, vole: false,
    caps: [...(d.capacites || [])] };
  if (capacite(e, 'cristaux')) { e.cristal = 0; appliquerCristal(e); }
  return e;
}
// cristaux (Ysold) : elle porte un cristal à la fois, qui donne sa faiblesse et sa résistance, et en change après chaque action
const cristalDe = e => capacite(e, 'cristaux').ordre[e.cristal];
function appliquerCristal(e) { const c = cristalDe(e); e.weak = c.faible; e.res = c.resiste; }
async function tournerCristal(e) {
  const c = capacite(e, 'cristaux'); if (!c || e.hp <= 0) return;
  e.cristal = (e.cristal + 1) % c.ordre.length; appliquerCristal(e);
  bMsg(tx('combat.cristal', { nom: e.name, cristal: t('combat.cristal.' + cristalDe(e).c) })); bOverlay(); await wait(850);
}
function mkInvite(id) { const h = HEROS[id], c = { id, lvl: char('kael').lvl, xp: 0, job: h.classe, eq: { arme: h.arme, armure: h.armure, acc: null }, invite: true }; fullC(c); return c; }
function finCombat() { for (const h of B.team) { delete h.poison; delete h.brulure; delete h.torpeur; delete h.guard; delete h.taunt; delete h.next; delete h.courage; delete h.esquive; delete h.rage; delete h.enchant; delete h.saut; delete h.oubli; delete h.echoLibre; } B = null; $('#units').innerHTML = ''; $('#app').classList.remove('inb'); SON.ambiance(); }
// rattrapage (0.9.0) : un héros en retard sur le niveau conseillé de l'étape gagne plus d'expérience, un héros très en avance
// en gagne moins. Le niveau conseillé est celui du bot appliqué à chaque étape de la quête principale (NIVEAU_ETAPE).
function multXP(h) {
  const e = etapeCourante(), cible = e ? NIVEAU_ETAPE[e.id] || h.lvl : 32, d = cible - h.lvl;
  return d >= 2 ? Math.min(2.5, 1 + .3 * (d - 1)) : d <= -5 ? .1 : d <= -3 ? .25 : d <= -2 ? .5 : 1;
}
function gainXP(x) {
  const ups = [];
  for (const h of team()) {
    const avant = stats(h); h.xp += Math.round(x * multXP(h)); let up = false;
    while (h.xp >= need(h.lvl)) { h.xp -= need(h.lvl); h.lvl++; up = true; }
    if (up) { const a = stats(h); h.hp += a.hp - avant.hp; h.pp += a.pp - avant.pp; clampC(h); ups.push(tx('combat.niveau', { nom: nomH(h), n: h.lvl })); }
  }
  return ups;
}

/* ---------- Commandes du héros ---------- */
const icTech = x => x.type === 'soin' || x.type === 'soins' || x.type === 'meditation' ? 'heart' : x.type === 'scan' ? 'search' : x.type === 'provoc' || x.type === 'rempart' ? 'shield'
  : x.type === 'vol' ? 'bag' : x.type === 'esquive' ? 'run' : x.type === 'courage' || x.type === 'rage' ? 'star' : x.type === 'sommeil' ? 'drop'
  : x.type === 'mixture' ? 'heart' : x.type === 'offrande' ? 'link' : x.type === 'enchant' ? 'star' : x.type === 'rappel' ? 'link' : x.type === 'sceau' ? 'shield' : x.type === 'saut' ? 'run' : 'spark';
function elTech(h, el) { const he = t('element.' + HEROS[h.id].el); return el === 'X' ? he : el === 'LX' ? t('element.L') + ' + ' + he : el === 'Z' ? t('element.' + elRegion()) : el ? t('element.' + el) : ''; }
async function heroCommand(h) {
  while (true) {
    const sk = CLASSES[h.job].tech, solo = aliveH().length < 2;
    const opts = [
      { k: 'attaque', ic: 'sword', label: esc(t('tech.attaque')), sub: esc(t('element.' + elArme(h))) },
      { k: 'skills', ic: 'spark', label: esc(t('combat.cmd.tech')), sub: esc(h.oubli > 0 ? t('combat.cmd.tech.oubli', { n: h.oubli }) : t('classe.' + h.job)), dis: h.oubli > 0 },
      { k: 'objet', ic: 'bag', label: esc(t('combat.cmd.objet')), sub: esc(t('combat.cmd.objet.sous', { n: itemCount() })), dis: !itemCount() },
      { k: 'garde', ic: 'shield', label: esc(t('combat.cmd.garde')), sub: esc(t('combat.cmd.garde.sous')) },
      { k: 'union', ic: 'link', label: esc(t('combat.union')), sub: esc(B.team.length < 2 ? t('combat.cmd.union.seul') : B.union >= 3 ? t('combat.cmd.union.prete') : `${B.union}/3`), dis: B.union < 3 || solo, cls: B.union >= 3 && !solo ? 'main fin-prete' : '' },
      { k: 'auto', ic: 'play', label: esc(t('combat.auto')), sub: esc(t(B.autoOk ? 'combat.cmd.auto.sous' : 'combat.cmd.auto.non')), dis: !B.autoOk },
      { k: 'fuir', ic: 'run', label: esc(t('combat.cmd.fuir')), sub: esc(t(B.canFlee ? 'combat.cmd.fuir.sous' : 'combat.cmd.fuir.non')), dis: !B.canFlee }
    ];
    const k = await menu(opts);
    if (k === 'garde' || k === 'fuir' || k === 'union' || k === 'auto') return { type: k };
    if (k === 'objet') {
      const it = await pickItem(); if (!it) continue;
      if (OBJETS[it].el) { bMsg(esc(t('combat.cible.ennemi', { quoi: t('objet.' + it) }))); const c = await pickEnemy(); if (!c) continue; return { type: 'item', it, t: c }; }
      const cible = await pickAlly(esc(t('combat.cible.allie', { quoi: t('objet.' + it) }))); if (!cible) continue;
      return { type: 'item', it, t: cible };
    }
    let s;
    if (k === 'skills') {
      const so = sk.map(id => { const x = TECHNIQUES[id], el = elTech(h, x.el), pp = h.echoLibre ? 0 : x.pp; return { k: id, ic: icTech(x), label: esc(t('tech.' + id)), sub: esc(`${pp} ${t('stat.pp')}${el ? ' · ' + el : ''} · ${t('tech.' + id + '.desc')}`), dis: h.pp < pp, cls: x.el ? 'el-' + elsOf(h, x.el).slice(-1)[0] : '' }; });
      so.push(retourOpt('back'));
      bMsg(esc(t('combat.tech.liste', { nom: nomH(h), classe: t('classe.' + h.job) })));
      const c = await menu(so, true); if (c === 'back') continue;
      s = { id: c, ...TECHNIQUES[c] };
    } else s = { id: 'attaque', cible: 'ennemi' };
    const nomT = t('tech.' + s.id);
    if (s.cible === 'ennemi') { bMsg(esc(t('combat.cible.ennemi', { quoi: nomT }))); const c = await pickEnemy(); if (!c) continue; return { type: 'skill', sk: s.id, t: c }; }
    if (s.cible === 'allie') { const c = await pickAlly(esc(t('combat.cible.allie', { quoi: nomT }))); if (!c) continue; return { type: 'skill', sk: s.id, t: c }; }
    return { type: 'skill', sk: s.id };
  }
}

/* ---------- Coups et effets ---------- */
function heroFx(h, texte, cls) { if (cls === 'heal') SON.bruitage(/^\+\d+$/.test(texte) ? 'soin' : 'bonus'); if (cls === 'heal' && /^\+\d+/.test(texte)) animSoin(h, /^\+\d+ /.test(texte)); const c = document.querySelector(`.pcard[data-h="${h.id}"]`); if (!c) return; const d = document.createElement('div'); d.className = 'fnum ' + (cls || ''); d.innerHTML = texte; c.appendChild(d); setTimeout(() => d.remove(), 1000); }
// corrode (Corrosion de l'Alchimiste) : enlève un point de garde même sans faiblesse ; aerien : touche un monstre en l'air (Saut)
// technique à plusieurs coups sur la même cible (0.10.6) : deux points de garde au plus (garde) et une seule charge
// d'Union pour la faiblesse (union) par cible et par action
async function strike(e, els, base, mult, brise = 1.5, corrode = false, aerien = false, garde = true, union = true) {
  if (e.dort) e.dort = false;
  // en l'air (envol) : seul le Vent l'atteint, ou un héros qui saute
  if (e.air && !els.includes('V') && !aerien) { const [x, y] = epos(e); fx(x, y, esc(t('combat.fx.rate')), 'res'); SON.bruitage('rate'); return esc(t('combat.air.rate', { nom: e.name })); }
  const weak = els.some(x => e.weak.includes(x)), res = !weak && els.some(x => e.res.includes(x));
  let m = mult, cls = '', tag = '';
  if (weak) { m *= 1.5; els.filter(x => e.weak.includes(x)).forEach(x => reveal(e.id, x)); cls = 'weak'; tag = t('combat.faiblesse') + ' '; if (!e.broken && garde) { e.shield--; if (!B.inUnion && union) B.union = Math.min(3, B.union + 1); } }
  else if (res) { m *= .5; els.forEach(x => { if (e.res.includes(x)) reveal(e.id, x, true); }); cls = 'res'; tag = t('combat.resiste') + ' '; }
  if (corrode && garde && !weak && !e.broken && !MONSTRES[e.id].intouchable) { e.shield--; tag += t('combat.corrode') + ' '; }
  if (e.broken) m *= brise;
  const dmg = Math.max(1, Math.round(base * rnd(.9, 1.1) * m));
  e.hp = Math.max(MONSTRES[e.id].intouchable || MONSTRES[e.id].fin ? 1 : 0, e.hp - dmg);
  await animCoup(e);   // animation du coup (anims.js)
  if (weak && !B.inUnion) await finArret(e, garde && !e.broken && e.shield <= 0 && e.hp > 0);   // micro-pause à l'impact
  const [x, y] = epos(e); fx(x, y, dmg, cls);
  const sonMag = B.anim && B.anim.genre === 'mag' && !B.inUnion, sonLame = B.anim && B.anim.genre === 'lame';
  SON.bruitage(weak ? (sonMag ? 'faiblesseMag' : 'faiblesse') : res ? 'resiste' : sonMag ? 'coupMag' : sonLame ? 'coupLame' : 'coup');
  for (const x of els) if ('TFEV'.includes(x)) { SON.bruitage('el' + x); break; }
  await hitFlash(e);
  let line = esc(tag + t('combat.perd', { nom: e.name, n: dmg }));
  if ((weak || corrode) && e.shield <= 0 && !e.broken && e.hp > 0) {
    e.broken = true; e.next += 50 / e.spd; effetBrise(e); SON.bruitage('brise'); if (!B.inUnion) B.union = Math.min(3, B.union + 1);
    line += ' ' + tx('combat.brise');
    if (e.air) { e.air = false; line += ' ' + tx('combat.air.chute', { nom: e.name }); }
    if (e.charged) { e.charged = false; line += ' ' + tx('combat.charge.annulee'); }
  }
  if (e.hp <= 0 && B.boss && !aliveE().length && !MONSTRES[e.id].fin && B.inUnion) { e.dying = true; e.finDiffere = true; line += ' ' + esc(t(MONSTRES[e.id].f ? 'combat.vaincue' : 'combat.vaincu', { nom: e.name })); }
  else if (e.hp <= 0 && B.boss && !aliveE().length && !MONSTRES[e.id].fin) { e.dying = true; await finBarreVide(e); await finCoupFinal(e); line += ' ' + esc(t(MONSTRES[e.id].f ? 'combat.vaincue' : 'combat.vaincu', { nom: e.name })); e.dying = false; }
  else if (e.hp <= 0) { e.dying = true; SON.bruitage('vaincu'); effetMort(e); line += ' ' + esc(t(MONSTRES[e.id].f ? 'combat.vaincue' : 'combat.vaincu', { nom: e.name })); bOverlay(); await wait(450); e.dying = false; }
  bOverlay();
  return line;
}
// élément de l'Attaque : celui de l'arme si elle en a un, sinon Lame
// Enchantement (Lame-mage) : l'Attaque prend l'élément du héros pendant 3 actions
function elArme(h) { if (h.enchant > 0) return HEROS[h.id].el; const a = h.eq.arme && EQUIPEMENT[h.eq.arme]; return (a && a.el) || 'L'; }
function elsOf(h, el) { const he = HEROS[h.id].el; return el === 'X' ? [he] : el === 'LX' ? ['L', he] : el === 'Z' ? [elRegion()] : el === 'C' ? [] : [el]; }
// Souvenir (Gardien des souvenirs) : la première faiblesse de la cible déjà notée au Codex, qu'elle a encore (cristaux)
function elsCodex(e) { const k = ((S.best[e.id] || {}).weak || []).filter(x => e.weak.includes(x)); return k.length ? [k[0]] : []; }
// élément de la région où l'équipe se trouve (techniques du Géomancien)
function elRegion() { return ELEMENT_REGION[regionDe(S.loc)] || 'T'; }
// Vol (Voleur, Corsaire) : l'objet du monstre (vol dans monstres.js), sinon de l'or. Une seule fois par monstre.
function voler(e, sur) {
  const d = MONSTRES[e.id];
  if (e.vole) return esc(t('combat.vol.rien', { nom: e.name }));
  if (!sur && Math.random() > (e.broken ? 1 : d.boss ? .45 : .65)) return esc(t('combat.vol.rate', { nom: e.name }));
  e.vole = true;
  if (d.vol) { gagner(d.vol); hud(); return tx('combat.vol.objet', { nom: e.name, objet: nomGain(d.vol) }); }
  const or = Math.max(5, e.gold * 2); S.gold += or; hud();
  return tx('combat.vol.or', { nom: e.name, n: or });
}
const nomGain = id => OBJETS[id] ? t('objet.' + id) : EQUIPEMENT[id] ? t('equip.' + id) : id;

async function heroAct(h, a) {
  let s = hs(h); const nm = nomH(h);
  // Chant de courage : Attaque et Magie +25 % pendant les 3 prochaines actions du héros
  if (h.courage > 0) { s = { ...s, atk: s.atk * 1.25, mag: s.mag * 1.25 }; h.courage--; }
  // Rage (Berserker) : Attaque +40 % pendant 3 actions (la Défense baisse dans dmgHero)
  if (h.rage > 0) { s = { ...s, atk: s.atk * 1.4 }; h.rage--; }
  // Brûlure : Attaque et Magie −30 % tant qu'elle n'est pas soignée
  if (h.brulure) s = { ...s, atk: s.atk * (1 - BRULURE), mag: s.mag * (1 - BRULURE) };
  // Fleur-lanterne : le porteur reprend une part de ses PV à chaque action
  const acc = h.eq.acc && EQUIPEMENT[h.eq.acc];
  if (acc && acc.regen && h.hp < s.hp) { const v = Math.min(Math.round(s.hp * acc.regen), s.hp - h.hp); h.hp += v; bCards(); heroFx(h, '+' + v, 'heal'); }
  // la cible est tombée entre-temps : on vise un autre ennemi
  if (a.t && a.t.isEnemy && a.t.hp <= 0) { const al = aliveE(); if (al.length) a.t = pick(al); }
  if (a.type === 'garde') { h.guard = true; effetStatut(h, 'haut'); bMsg(esc(t('combat.garde.texte', { nom: nm }))); bCards(); await wait(500); return .6; }
  if (a.type === 'fuir') {
    if (Math.random() < .7) { bMsg(esc(t('combat.fuite'))); await wait(650); return 'fled'; }
    B.streak = 0; bMsg(esc(t('combat.fuite.rate'))); await wait(650); return 1;
  }
  if (a.type === 'item') {
    const it = OBJETS[a.it], c = a.t, plus = CLASSES[h.job].objetsPlus || 1;
    S.inv[a.it]--;
    // fiole : un coup de son élément, sans la Défense du monstre
    if (it.el) {
      if (c.hp <= 0) { const al = aliveE(); if (!al.length) return .8; a.t = pick(al); }
      const mult = 1 + .15 * Math.min(B.streak, 3); B.streak++;
      B.anim = { genre: 'mag', el: it.el }; const l = await strike(a.t, [it.el], it.degats * plus, mult); B.anim = null;
      bMsg(esc(t('combat.fiole', { nom: nm, objet: t('objet.' + a.it) })) + ' ' + l); bDraw(); await wait(600); return .8;
    }
    const cs = hs(c);
    let line = esc(t('combat.objet', { nom: nm, objet: t('objet.' + a.it), cible: nomH(c) })) + ' ';
    if (it.soigne) { const g = it.soigne.filter(x => c[x]); for (const x of it.soigne) delete c[x]; bCards(); if (g.length) { heroFx(c, esc(t('combat.purge.court')), 'heal'); line += esc(t('combat.purge.un', { nom: nomH(c) })) + ' '; } }
    if (it.hp) { const v = Math.min(Math.round(it.hp * plus), cs.hp - c.hp); c.hp += v; bCards(); heroFx(c, '+' + v, 'heal'); line += esc(t('combat.plus.pv', { n: v })); }
    if (it.pp) { const v = Math.min(Math.round(it.pp * plus), cs.pp - c.pp); c.pp += v; bCards(); heroFx(c, '+' + v + ' ' + t('stat.pp'), 'heal'); line += esc(t('combat.plus.pp', { n: v })); }
    bMsg(line); await wait(650); return .8;
  }
  if (a.type === 'union') {
    B.union = 0; B.streak++; B.inUnion = true;
    bMsg(tx('combat.union.texte'));
    await unionDebut();   // mise en scène seule (moteur/union.js)
    const lines = []; let total = 0;
    for (const e of aliveE()) for (const m of aliveH()) {
      if (e.hp <= 0) break;
      const ms = hs(m), base = Math.max(ms.atk * 1.05 - e.def * .6, ms.mag - e.def * .3), avant = e.hp;
      lines.push(await strike(e, [HEROS[m.id].el], Math.max(3, base), 1)); total += avant - e.hp; await unionCoup(m, e);
    }
    B.inUnion = false;
    await unionFin(total);
    // boss tué par l'Union : le coup final attend la fin de l'Union (barre déjà à 0)
    for (const e of B.enemies) if (e.finDiffere) { await wait(250); await finCoupFinal(e); e.finDiffere = false; e.dying = false; bOverlay(); }
    bMsg(lines.filter(l => l.includes('<b>') || /vaincu/.test(l)).join(' ') || esc(t('combat.union.fin'))); bDraw(); await wait(300); return 1.2;
  }
  const sk = a.sk === 'attaque' ? { el: elArme(h), type: 'phys', pow: 1, pp: 0, cible: 'ennemi', poids: 1 } : TECHNIQUES[a.sk], nomT = t('tech.' + a.sk);
  // Rappel (Gardien des souvenirs) : refait la dernière technique d'un allié (B.dernier)
  if (a.sk !== 'rappel' && !a.elDe) B.dernier[h.id] = { type: 'skill', sk: a.sk, t: a.t };
  const libre = h.echoLibre && sk.pp > 0; if (libre) h.echoLibre = false;
  if (!a.gratuit && !libre) h.pp -= sk.pp; bCards();
  if (h.enchant > 0 && a.sk !== 'enchant') h.enchant--;
  if (sk.type === 'scan') {
    revealAll(a.t.id);
    bMsg(tx('combat.scan', { nom: nm, cible: a.t.name, faibles: a.t.weak.map(e => t('element.' + e)).join(', ') }) + (a.t.res.length ? esc(t('combat.scan.res', { res: a.t.res.map(e => t('element.' + e)).join(', ') })) : '') + '.');
    bOverlay(); await wait(800); return sk.poids;
  }
  if (sk.type === 'soin') { const c = a.t, v = Math.min(Math.round(s.mag * sk.pow + 12), hs(c).hp - c.hp); c.hp += v; bCards(); heroFx(c, '+' + v, 'heal'); bMsg(esc(t('combat.soin', { nom: nm, cible: nomH(c), n: v }))); await wait(650); return sk.poids; }
  if (sk.type === 'soins') { const vs = []; for (const c of aliveH()) { const v = Math.min(Math.round(s.mag * sk.pow + 8), hs(c).hp - c.hp); c.hp += v; vs.push([c, v]); } bCards(); vs.forEach(([c, v]) => heroFx(c, '+' + v, 'heal')); bMsg(esc(t('combat.soins', { nom: nm }))); await wait(700); return sk.poids; }
  if (sk.type === 'provoc') { h.taunt = true; effetStatut(h, 'haut'); bMsg(esc(t('combat.provoc', { nom: nm }))); bCards(); await wait(550); return sk.poids; }
  if (sk.type === 'rempart') { B.wall = h; effetStatut(h, 'haut'); bMsg(esc(t('combat.rempart', { nom: nm }))); await wait(600); return sk.poids; }
  if (sk.type === 'meditation') {
    const v = Math.min(Math.round(s.hp * .3), s.hp - h.hp), p = Math.min(8, s.pp - h.pp); h.hp += v; h.pp += p; bCards(); heroFx(h, '+' + v, 'heal');
    bMsg(esc(t('combat.meditation', { nom: nm, n: v, p }))); await wait(650); return sk.poids;
  }
  if (sk.type === 'esquive') { h.esquive = true; effetStatut(h, 'haut'); bMsg(esc(t('combat.esquive', { nom: nm }))); bCards(); await wait(550); return sk.poids; }
  if (sk.type === 'courage') {
    for (const c of aliveH()) { c.courage = 3; heroFx(c, esc(t('combat.courage.court')), 'heal'); effetStatut(c, 'haut'); }
    bMsg(tx('combat.courage', { nom: nm })); bCards(); await wait(700); return sk.poids;
  }
  if (sk.type === 'vol') { bMsg(voler(a.t)); await wait(750); return sk.poids; }
  if (sk.type === 'enchant') { h.enchant = 3; effetStatut(h, 'haut', HEROS[h.id].el); heroFx(h, esc(t('combat.enchant.court')), ''); bMsg(tx('combat.enchant', { nom: nm, el: t('element.' + HEROS[h.id].el) })); bCards(); await wait(600); return sk.poids; }
  if (sk.type === 'rappel') {
    const c = a.t, d = B.dernier[c.id], x = d && (d.sk === 'attaque' ? { pp: 0 } : TECHNIQUES[d.sk]);
    if (!d || !x) { bMsg(esc(t('combat.rappel.rien', { nom: nm, cible: nomH(c) }))); await wait(650); return sk.poids; }
    if (h.pp < x.pp) { bMsg(tx('combat.rappel.pp', { nom: nm, tech: t('tech.' + d.sk) })); await wait(650); return sk.poids; }
    bMsg(tx('combat.rappel', { nom: nm, cible: nomH(c), tech: t('tech.' + d.sk) })); heroFx(h, esc(t('combat.rappel.court')), 'heal'); await wait(600);
    const r = { type: 'skill', sk: d.sk, t: d.t, elDe: c.id };
    // la cible du souvenir est tombée : un autre monstre, ou l'allié le plus blessé
    if (r.t && r.t.isEnemy && r.t.hp <= 0) { const al = aliveE(); r.t = al.length ? pick(al) : null; }
    else if (r.t && !r.t.isEnemy && r.t.hp <= 0) r.t = aliveH().reduce((p, q) => p.hp / hs(p).hp < q.hp / hs(q).hp ? p : q);
    // une technique sur soi (Méditation, Provocation…) s'applique au Gardien
    if (r.t === c && TECHNIQUES[d.sk] && TECHNIQUES[d.sk].cible === 'soi') r.t = h;
    return await heroAct(h, r);
  }
  // Sceau de mémoire : l'équipe subit un tiers de dégâts en moins pendant les prochaines actions des monstres
  if (sk.type === 'sceau') { B.sceau = sk.tours; for (const c of aliveH()) { heroFx(c, esc(t('combat.sceau.court')), 'heal'); effetStatut(c, 'haut'); } bMsg(tx('combat.sceau', { nom: nm, n: sk.tours })); bOverlay(); await wait(650); return sk.poids; }
  // Saut (Dragonnier) : le héros quitte le combat jusqu'à son prochain tour, où il retombe sur sa cible (atterrir)
  if (sk.type === 'saut') { h.saut = a.t; heroFx(h, esc(t('combat.saut.court')), ''); bMsg(tx('combat.saut', { nom: nm, cible: a.t.name })); bCards(); await wait(600); return sk.poids; }
  if (sk.type === 'rage') { h.rage = 3; effetStatut(h, 'haut'); heroFx(h, esc(t('combat.rage.court')), ''); bMsg(tx('combat.rage', { nom: nm })); bCards(); await wait(600); return sk.poids; }
  // Apaisement (Barde), Purification (Sage, Gardien) : soigne l'équipe et retire ses états
  if (sk.type === 'purge') {
    const vs = []; for (const c of aliveH()) { for (const x of ETATS) delete c[x]; const v = Math.min(Math.round(s.mag * sk.pow + 8), hs(c).hp - c.hp); c.hp += v; vs.push([c, v]); }
    bCards(); vs.forEach(([c, v]) => heroFx(c, '+' + v, 'heal')); bMsg(esc(t('combat.purge', { nom: nm }))); await wait(700); return sk.poids;
  }
  if (sk.type === 'mixture') {
    const vs = []; for (const c of aliveH()) { for (const x of ETATS) delete c[x]; const v = Math.min(Math.round(s.mag * sk.pow + 10), hs(c).hp - c.hp); c.hp += v; c.pp = Math.min(hs(c).pp, c.pp + 4); vs.push([c, v]); }
    bCards(); vs.forEach(([c, v]) => heroFx(c, '+' + v, 'heal')); bMsg(esc(t('combat.mixture', { nom: nm }))); await wait(700); return sk.poids;
  }
  if (sk.type === 'offrande') {
    const c = a.t, cout = Math.min(h.hp - 1, Math.round(s.hp * .15)), p = Math.min(15, hs(c).pp - c.pp);
    h.hp -= cout; c.pp += p; bCards(); heroFx(c, '+' + p + ' ' + t('stat.pp'), 'heal');
    bMsg(esc(t('combat.offrande', { nom: nm, cible: nomH(c), n: cout, p }))); await wait(650); return sk.poids;
  }
  if (sk.type === 'sommeil') {
    const e = a.t, d = MONSTRES[e.id];
    if (d.boss || d.endormi === false) bMsg(esc(t('combat.dort.resiste', { nom: e.name })));
    else if (Math.random() < .75) { e.dort = true; e.charged = false; effetStatut(e, 'dort'); bMsg(tx('combat.dort', { nom: e.name })); }
    else bMsg(esc(t('combat.dort.rate', { nom: e.name })));
    bOverlay(); await wait(700); return sk.poids;
  }
  const mult = 1 + .15 * Math.min(B.streak, 3); B.streak++;
  // Rappel : la technique garde l'élément de l'allié dont c'est le souvenir (a.elDe)
  const qui = a.elDe ? { id: a.elDe } : h;
  const lines = [], els = elsOf(qui, sk.el), pirate = CLASSES[h.job].pirate, brise = pirate ? 2 : 1.5;
  // affinité : technique d'un élément fixe qui est aussi celui du héros
  const aff = sk.el && sk.el.length === 1 && 'LTFEV'.includes(sk.el) && sk.el === HEROS[qui.id].el && a.sk !== 'attaque' ? AFFINITE : 1;
  const cibles = sk.cible === 'tous' ? aliveE() : sk.cible === 'hasard2' ? [null, null] : Array(sk.coups || 1).fill(a.t);
  B.anim = { genre: a.sk === 'attaque' ? 'lame' : sk.type === 'phys' && !sk.mixte ? 'phys' : 'mag', el: (els[0] || 'L') };
  const touches = new Map();
  for (let e of cibles) {
    if (!e) { const al = aliveE(); if (!al.length) break; e = pick(al); }
    if (e.hp <= 0) continue;
    const n = touches.get(e) || 0; touches.set(e, n + 1);
    const base = sk.mixte ? (s.atk + s.mag) / 2 * sk.pow - e.def * .45 : sk.type === 'phys' ? s.atk * sk.pow - e.def * .6 : s.mag * sk.pow - e.def * .3;
    lines.push(await strike(e, sk.el === 'C' ? elsCodex(e) : els, Math.max(2, base * armure(e, sk)), mult * aff, brise, !!sk.corrode, false, n < 2, n === 0));
  }
  // Furie (Berserker) : le héros perd une part de ses PV en frappant
  if (sk.recul) { const r = Math.min(h.hp - 1, Math.round(s.hp * sk.recul)); if (r > 0) { h.hp -= r; heroFx(h, r, ''); lines.push(esc(t('combat.recul', { nom: nm, n: r }))); } }
  // Larcin (Voleur) : tente un vol après le coup
  if (sk.larcin && a.t && a.t.hp > 0) lines.push(voler(a.t));
  // Corsaire : vole parfois en frappant
  if (pirate && sk.type === 'phys' && a.t && a.t.hp > 0 && !a.t.vole && Math.random() < .3) lines.push(voler(a.t, true));
  bMsg(esc(nomT) + (mult > 1 ? ' ' + esc(t('combat.chaine.court', { m: mult.toFixed(2) })) : '') + ' : ' + lines.join(' '));
  B.anim = null;
  bDraw(); await wait(sk.cible === 'tous' ? 750 : 600); return sk.poids;
}
// fin du Saut : le héros retombe sur sa cible (une autre si elle est tombée), même si elle est en l'air
async function atterrir(h) {
  const sk = TECHNIQUES.saut, s = hs(h); let e = h.saut; h.saut = null;
  if (!e || e.hp <= 0) { const al = aliveE(); if (!al.length) return 1; e = pick(al); }
  const mult = 1 + .15 * Math.min(B.streak, 3); B.streak++;
  B.anim = { genre: 'phys', el: elsOf(h, sk.el)[0] || 'L' };
  const line = await strike(e, elsOf(h, sk.el), Math.max(2, (s.atk * sk.pow - e.def * .6) * armure(e, sk)), mult, 1.5, false, true); B.anim = null;
  bMsg(tx('combat.saut.chute', { nom: nomH(h) }) + ' ' + line); bDraw(); await wait(700); return 1;
}
// renvoie les dégâts, ou null si le héros a esquivé
async function dmgHero(c, raw) {
  const s = hs(c);
  if (c.esquive) { c.esquive = false; bCards(); effetEsquive(c); heroFx(c, esc(t('combat.esquive.court')), 'heal'); await wait(160); return null; }
  let d = Math.max(1, Math.round((raw - s.def * (c.rage > 0 ? .7 : 1) * (c.taunt ? .9 : .6)) * rnd(.9, 1.1)));
  if (c.guard) d = Math.max(1, Math.round(d / 2));
  if (B.wall && B.wall.hp > 0) d = Math.max(1, Math.round(d / 2));
  if (B.sceau > 0) d = Math.max(1, Math.round(d * 2 / 3));
  if (B.cur && B.cur.isEnemy) effetAssaut(B.cur);
  c.hp = Math.max(0, c.hp - d); bCards(); heroFx(c, d, ''); SON.bruitage(c.hp ? 'recu' : 'ko'); effetCoupRecu(c, d, s.hp); if (!c.hp) effetKO(c); await hitFlash(c);
  return d;
}

/* ---------- États, phase 2 des boss, carapace et voile (0.9.0) ---------- */
const ETATS = ['poison', 'brulure', 'torpeur'];
const HISTOIRE = .75;
const POISON = .06, BRULURE = .3, TORPEUR = 3;
// capacité etat : un coup du monstre peut empoisonner, brûler ou engourdir (chance) ; renvoie le texte à ajouter
function infliger(e, c) {
  const x = capacite(e, 'etat'); if (!x || c.hp <= 0 || Math.random() >= x.chance) return '';
  if (x.etat === 'torpeur') { if (c.torpeur) return ''; c.torpeur = TORPEUR; }
  else { if (c[x.etat]) return ''; c[x.etat] = true; }
  heroFx(c, esc(t('etat.' + x.etat + '.court')), ''); bCards(); effetStatut(c, x.etat);
  return ' ' + tx('combat.etat.' + x.etat, { nom: nomH(c) });
}
// carapace : coups physiques réduits de moitié ; voile : magie réduite de moitié ; plus rien une fois la garde brisée
function armure(e, sk) {
  const d = MONSTRES[e.id]; if (e.broken) return 1;
  if (d.carapace && sk.type !== 'mag' && !sk.mixte) return .5;
  if (d.voile && (sk.type === 'mag' || sk.mixte)) return .5;
  return 1;
}
// phase 2 : sous la moitié de ses PV, un boss s'emporte (Attaque +20 %, Vitesse +10 %, capacités de phase2)
async function phaseDeux() {
  for (const e of aliveE()) {
    const d = MONSTRES[e.id];
    if (!d.boss || d.intouchable || d.rage === false || e.phase2 || e.hp > e.mhp * .5) continue;
    e.phase2 = true; e.atk = Math.round(e.atk * 1.2); e.spd *= 1.1;
    if (d.phase2) e.caps.push(...d.phase2);
    const [x, y] = epos(e); fx(x, y - 10, esc(t('combat.fx.rage')), 'brk'); SON.bruitage('brise'); effetStatut(e, 'haut', null, '#ff5a4a');
    bMsg(tx(existe(`monstre.${e.id}.rage`) ? `monstre.${e.id}.rage` : 'combat.rage.boss', { nom: e.name })); bOverlay(); await wait(1100);
  }
}

/* ---------- Tour d'un monstre ---------- */
const capacite = (e, type) => (e.caps || MONSTRES[e.id].capacites || []).find(c => c.type === type);
// un héros qui saute (Dragonnier) est hors d'atteinte jusqu'à ce qu'il retombe
const aPortee = () => aliveH().filter(h => !h.saut);
async function enemyAct(e) {
  const al = aPortee(); if (!al.length) { bMsg(esc(t('combat.saut.attend', { nom: e.name }))); await wait(600); return 1; }
  if (e.dort) {
    if (Math.random() < .25) { e.dort = false; bMsg(esc(t('combat.reveil', { nom: e.name }))); }
    else bMsg(esc(t('combat.dort.tour', { nom: e.name })));
    bOverlay(); await wait(650); return 1;
  }
  const tn = al.find(h => h.taunt);
  const cible = () => { const v = aPortee(); return tn && tn.hp > 0 && !tn.saut ? tn : Math.random() < .4 ? v.reduce((a, b) => a.hp < b.hp ? a : b) : pick(v); };
  // envol : il pique en redescendant, puis remonte au tour suivant (sa garde brisée le fait tomber, voir strike)
  const envol = capacite(e, 'envol');
  if (envol && e.air) {
    e.air = false; bMsg(tx(`monstre.${e.id}.pique`, { nom: e.name })); await wait(400);
    for (const h of al) await dmgHero(h, e.atk * envol.mult * .6); bDraw(); await wait(600); return 1;
  }
  if (envol && !e.broken) { e.cnt++; if (e.cnt % 2 === 0) { e.air = true; effetStatut(e, 'haut', null, '#bfe9ff'); bMsg(tx(`monstre.${e.id}.envol`, { nom: e.name })); bDraw(); await wait(800); return .8; } }
  const charge = capacite(e, 'charge');
  if (charge) {
    if (e.charged) { e.charged = false; bMsg(tx(`monstre.${e.id}.special`, { nom: e.name })); await wait(400); for (const h of al) await dmgHero(h, e.atk * charge.mult); bDraw(); await wait(600); return 1; }
    e.cnt++;
    if (e.cnt % 3 === 2) { e.charged = true; effetStatut(e, 'charge'); bMsg(tx(`monstre.${e.id}.charge`, { nom: e.name })); bDraw(); await wait(950); return 1; }
  }
  const spores = capacite(e, 'spores');
  if (spores && Math.random() < spores.chance) { bMsg(tx(`monstre.${e.id}.special`, { nom: e.name })); await wait(300); let l = ''; for (const h of al) { const d = await dmgHero(h, e.atk * spores.mult); if (d !== null) l += infliger(e, h); } bDraw(); if (l) { bMsg(tx(`monstre.${e.id}.special`, { nom: e.name }) + l); await wait(500); } await wait(500); return 1; }
  const regen = capacite(e, 'regen');
  if (regen && e.hp < e.mhp * regen.seuil && Math.random() < regen.chance) {
    const v = Math.min(regen.v, e.mhp - e.hp); e.hp += v; fx(...epos(e), '+' + v, 'heal');
    bMsg(tx(existe(`monstre.${e.id}.soin`) ? `monstre.${e.id}.soin` : `monstre.${e.id}.special`, { nom: e.name, v })); bDraw(); await wait(650); return 1;
  }
  // appel : un renfort prend la place d'un allié tombé
  const appel = capacite(e, 'appel'), libre = B.enemies.findIndex(x => x.hp <= 0 && x !== e);
  if (appel && libre >= 0 && Math.random() < appel.chance) {
    const r = mkEnnemi(appel.id, B.enemies[libre].name); r.next = e.next + 100 / r.spd; B.enemies[libre] = r; seen(appel.id);
    poserMonstres(B.enemies); bMsg(tx(`monstre.${e.id}.appel`, { nom: e.name, renfort: r.name })); bDraw(); await wait(800); return 1;
  }
  // oubli (Paupière du monde) : un héros frappé oublie ses techniques pendant 2 actions, sauf sous le Sceau de mémoire
  const oubli = capacite(e, 'oubli'), proies = aPortee().filter(h => !h.oubli);
  if (oubli && proies.length && Math.random() < oubli.chance) {
    const c = proies.reduce((a, b) => a.pp > b.pp ? a : b); bMsg(tx(`monstre.${e.id}.oubli`, { nom: e.name, cible: nomH(c) })); await wait(500);
    const d = await dmgHero(c, e.atk * .8), l = d === null ? esc(t('combat.esquive.coup', { nom: nomH(c) })) : esc(t('combat.perd', { nom: nomH(c), n: d }));
    if (d !== null && B.sceau > 0) { heroFx(c, esc(t('combat.sceau.court')), 'heal'); bMsg(l + ' ' + tx('combat.oubli.sceau', { nom: nomH(c) })); }
    else if (d !== null && c.hp > 0) { c.oubli = 2; heroFx(c, esc(t('combat.oubli.court')), ''); effetStatut(c, 'bas'); bMsg(l + ' ' + tx('combat.oubli', { nom: nomH(c) })); }
    else bMsg(l + (c.hp <= 0 ? ' ' + tx('combat.a.terre', { nom: nomH(c) }) : ''));
    bDraw(); await wait(900); return 1;
  }
  const fort = capacite(e, 'fort'), coup = fort && Math.random() < fort.chance;
  const dbl = capacite(e, 'double'), fois = !coup && dbl && !(dbl.garde && e.broken) && Math.random() < dbl.chance ? 2 : 1;
  const drain = capacite(e, 'drain'), mord = !coup && fois === 1 && drain && Math.random() < drain.chance;
  if (coup) effetCoupFort();
  const lignes = [];
  for (let i = 0; i < fois; i++) {
    const vivants = aPortee(); if (!vivants.length) break;
    const c = cible(), d = await dmgHero(c, e.atk * (coup ? fort.mult : 1)), nc = nomH(c);
    if (d === null) { lignes.push(esc(t('combat.esquive.coup', { nom: nc }))); continue; }
    let l = esc(t('combat.perd', { nom: nc, n: d })) + (c.guard ? ' ' + esc(t('combat.en.garde')) : '') + infliger(e, c);
    if (mord) { const v = Math.min(d, e.mhp - e.hp); e.hp += v; if (v) fx(...epos(e), '+' + v, 'heal'); l += ' ' + esc(t('combat.drain', { nom: e.name, n: v })); }
    if (c.hp <= 0) l += ' ' + tx('combat.a.terre', { nom: nc });
    lignes.push(l);
  }
  // nom du coup puissant : monstre.<id>.coup quand .special sert déjà à une autre capacité (charge, regen)
  const debut = coup ? t('combat.fort', { nom: e.name, coup: t(existe(`monstre.${e.id}.coup`) ? `monstre.${e.id}.coup` : `monstre.${e.id}.special`) }) : fois > 1 ? t('combat.double', { nom: e.name }) : mord ? t('combat.mord', { nom: e.name }) : t('combat.attaque', { nom: e.name });
  bMsg(esc(debut) + ' ' + lignes.join(' '));
  bDraw(); await wait(fois > 1 ? 800 : 650); return 1;
}
