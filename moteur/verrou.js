/* Lanterval · verrou de l'acte 2 (monétisation : l'acte 1 est gratuit, la suite est payante).
   Le verrou est à l'entrée du Marais salant, seul passage de la vallée vers la côte de Salvent :
   il s'ouvre à la fin de l'acte 1 (a1.e10) et ne contient rien de l'acte 1. Tout le reste de la vallée reste jouable.
   Sur la carte, un cadenas doré marque le marais ; toucher le cadenas, le marais ou un trajet qui le traverse
   ouvre la fenêtre « La suite de l'aventure » (fermable).

   VERROU_ACTIF : false = aucun verrou (tout est gratuit).
   VERROU_ACHAT : false = version de test, la fenêtre propose « Déverrouiller » gratuitement ;
                  true  = 1.1, achat unique Google Play (produit suite_aventure, extension @capgo/native-purchases)
                  dans l'appli Android ; la version web (aperçu, mode test) garde le bouton gratuit.
   L'achat est restauré à chaque lancement (getPurchases) et au bouton « Restaurer l'achat » : réinstaller ou
   changer de téléphone ne fait pas repayer. Code examinateur (Google n'achète rien pour examiner) : toucher 5 fois
   le cadenas de la fenêtre, puis saisir le code (seule son empreinte SHA-256 est dans le jeu, EMPREINTE_EXAMEN).
   1.1.1 : la clé lanterval-acte2 retient d'où vient le déblocage ('achat' = Google Play, 'examen' = code examinateur,
   '1' = test et parties d'avant la 1.1). Un déblocage 'achat' est revérifié à chaque lancement : si Google Play répond
   que l'achat n'existe plus (remboursé), la suite se referme (le bouton « Restaurer l'achat » reste là).
   Le déblocage est gardé sur l'appareil (clé lanterval-acte2), jamais dans la sauvegarde ni dans son code :
   un code de sauvegarde partagé ne débloque rien (0.10.5 : une sauvegarde importée qui a passé l'acte 1 demande
   le déblocage avant de reprendre, au bouton Continuer et à la Partie+). Les parties déjà avancées sur l'appareil
   avant 0.10.5 (testeurs) sont débloquées une fois pour toutes au premier lancement (acte2Anciens). */
const VERROU_ACTIF = true;
const VERROU_ACHAT = true;
const PRODUIT_SUITE = 'suite_aventure';
const EMPREINTE_EXAMEN = '39122f810f86ea97d5395d985efb6f48c2e032ada0d68b32fe865929fba9be2e';
const CLE_ACTE2 = 'lanterval-acte2';
const ZONE_VERROU = 'marais';
const CLE_ACTE2_ANCIENS = 'lanterval-acte2-anciens';

const SOURCES_ACTE2 = ['1', 'achat', 'examen'];
function acte2Source() { try { return localStorage.getItem(CLE_ACTE2); } catch (e) { return null; } }
function acte2Achete() { return SOURCES_ACTE2.includes(acte2Source()); }
// oui : true (test, parties anciennes), 'achat' ou 'examen' ; false referme
function acte2Debloquer(oui) { try { if (oui) localStorage.setItem(CLE_ACTE2, typeof oui === 'string' ? oui : '1'); else localStorage.removeItem(CLE_ACTE2); } catch (e) {} }
// la partie a passé le verrou : une étape d'un autre acte finie, la fin vue, une partie+, ou l'équipe déjà au-delà
function acte2DejaJoue() {
  if (!S) return false;
  return S.plus > 0 || (S.finVue || 0) > 0 || S.etapes.some(id => !id.startsWith('a1.'))
    || lieuActuel() === ZONE_VERROU || regionDe(S.loc) !== 'vallee';
}
// le verrou ne se montre qu'une fois le marais ouvert par l'histoire (fin de l'acte 1)
function acte2Verrouille() { return VERROU_ACTIF && !!S && lieuOuvert(ZONE_VERROU) && !acte2Achete(); }
// la sauvegarde a passé l'acte 1 mais la suite n'est pas débloquée sur cet appareil (code de sauvegarde importé)
function acte2Bloque() { return VERROU_ACTIF && !acte2Achete() && acte2DejaJoue(); }
// au premier lancement de 0.10.5 : une partie déjà avancée sur l'appareil reste jouable (testeurs) ;
// la marque est posée une seule fois, donc un code importé ensuite ne profite pas de cette exception
function acte2Anciens() {
  try {
    if (localStorage.getItem(CLE_ACTE2_ANCIENS)) return;
    localStorage.setItem(CLE_ACTE2_ANCIENS, '1');
    if (acte2DejaJoue()) acte2Debloquer(true);
  } catch (e) {}
}
// avant de reprendre une partie (Continuer, Partie+) : true si on peut y aller
async function acte2Passage() { return !acte2Bloque() || await ouvrirVerrou(); }
// fin de l'acte 1 (événement ['trailer'] de a1.e10) : la bande-annonce, puis la fenêtre du verrou si la suite est fermée
async function finActe1() {
  await trailer();
  if (VERROU_ACTIF && !acte2Achete()) await ouvrirVerrou();
}
// un trajet vers dest passe par le marais (ou y mène)
function trajetVerrouille(dest, r) {
  if (!acte2Verrouille()) return false;
  r = r || route(dest);
  return dest === ZONE_VERROU || !!(r && r.via.some(([z]) => z === ZONE_VERROU));
}

// renvoie une promesse tenue quand la fenêtre se ferme (true si la suite a été déverrouillée)
function ouvrirVerrou() {
  return new Promise(res => {
    const achat = achatPlay();
    const sh = modal(sheetHead(t('verrou.titre')) + `<div class="verrou-fen">
      <div class="verrou-ic" id="v-ic">${ic('lock')}</div>
      ${lignes('verrou.texte').map(l => `<p class="ptext">${html(l)}</p>`).join('')}
      ${achat ? '' : `<p class="note">${html(t('verrou.test'))}</p>`}
      <p class="note" id="v-etat" aria-live="polite"></p>
      <div id="v-code" hidden><input id="v-code-in" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${esc(t('verrou.code'))}" placeholder="${esc(t('verrou.code'))}"><button class="btn" id="v-code-ok"><span class="tx"><span>${esc(t('verrou.code.ok'))}</span></span></button></div>
    </div><div class="acts">
      <button class="btn main wide" id="v-ok"><span class="ic">${ic('lock')}</span><span class="tx"><span>${esc(t(achat ? 'verrou.acheter' : 'verrou.deverrouiller'))}</span>${achat ? '<small id="v-prix"></small>' : ''}</span></button>
      ${achat ? `<button class="btn wide" id="v-restaurer"><span class="ic">${ic('save')}</span><span class="tx"><span>${esc(t('verrou.restaurer'))}</span><small>${esc(t('verrou.restaurer.sous'))}</small></span></button>` : ''}
      <button class="btn wide" id="v-trailer"><span class="ic">${ic('play')}</span><span class="tx"><span>${esc(t('verrou.trailer'))}</span></span></button>
      <button class="btn ghost wide" id="v-non"><span class="ic">${ic('back')}</span><span class="tx"><span>${esc(t('verrou.plus.tard'))}</span><small>${esc(t('verrou.plus.tard.sous'))}</small></span></button>
    </div>`);
    const etat = cle => { const e = sh.querySelector('#v-etat'); if (e) e.innerHTML = cle ? html(t(cle)) : ''; };
    const ouvert = src => { acte2Debloquer(src || true); acte2Ouvert(); res(true); };
    let occupe = false;
    sh.querySelector('#mclose').onclick = sh.querySelector('#v-non').onclick = () => { fermerFenetre(); res(false); };
    sh.querySelector('#v-trailer').onclick = async () => { closeModal(); await trailer(); res(await ouvrirVerrou()); };
    sh.querySelector('#v-ok').onclick = async () => {
      if (!achat) { ouvert(); return; }
      if (occupe) return; occupe = true; etat('verrou.achat.cours');
      const r = await acheterActe2();
      occupe = false;
      if (r === 'ok') ouvert('achat'); else etat(r === 'annule' ? null : 'verrou.achat.' + r);
    };
    if (achat) {
      sh.querySelector('#v-restaurer').onclick = async () => {
        if (occupe) return; occupe = true; etat('verrou.restaurer.cours');
        const r = await restaurerAchat();
        occupe = false;
        if (r === 'ok') ouvert('achat'); else etat(r === 'aucun' ? 'verrou.restaurer.aucun' : 'verrou.achat.erreur');
      };
      prixSuite().then(p => { const el = sh.querySelector('#v-prix'); if (el && p) el.textContent = p; });
    }
    // code examinateur : 5 touches sur le cadenas font apparaître le champ
    let touches = 0;
    sh.querySelector('#v-ic').onclick = () => { if (++touches >= 5) { const c = sh.querySelector('#v-code'); c.hidden = false; sh.querySelector('#v-code-in').focus(); } };
    const essayer = async () => {
      const v = sh.querySelector('#v-code-in').value.trim().toUpperCase().replace(/\s+/g, '');
      if (v && await empreinte(v) === EMPREINTE_EXAMEN) ouvert('examen'); else etat('verrou.code.faux');
    };
    sh.querySelector('#v-code-ok').onclick = essayer;
    sh.querySelector('#v-code-in').onkeydown = e => { if (e.key === 'Enter') essayer(); };
  });
}
function acte2Ouvert() {
  closeModal();
  SON.bruitage('trouve');
  S.msg = tx('verrou.ouvert', { lieu: nomLieu(ZONE_VERROU) });
  if (!busy && !B) renderStable();
}

async function empreinte(txt) {
  try { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  catch (e) { return ''; }
}

// ---------- Achat Google Play (appli Android) ----------
function pluginAchat() {
  const C = window.Capacitor;
  if (!(C && C.isNativePlatform && C.isNativePlatform())) return null;
  return (C.Plugins && C.Plugins.NativePurchases) || null;
}
// vrai achat seulement dans l'appli ; la version web et le mode test gardent le bouton gratuit
function achatPlay() { return VERROU_ACHAT && APPLI; }
async function prixSuite() {
  const P = pluginAchat(); if (!P) return null;
  try { const r = await P.getProduct({ productIdentifier: PRODUIT_SUITE, productType: 'inapp' }); return (r && r.product && r.product.priceString) || null; }
  catch (e) { return null; }
}
// 'ok' | 'annule' | 'attente' (paiement en cours de validation) | 'erreur'
async function acheterActe2() {
  const P = pluginAchat(); if (!P) return 'erreur';
  try {
    const tr = await P.purchaseProduct({ productIdentifier: PRODUIT_SUITE, productType: 'inapp', quantity: 1 });
    if (tr && tr.purchaseState === '0') return 'attente';
    return 'ok';
  } catch (e) {
    const code = String((e && (e.code || e.message)) || '');
    if (/CANCEL/i.test(code)) return 'annule';
    if (/ALREADY_OWNED/i.test(code)) return (await restaurerAchat()) === 'ok' ? 'ok' : 'erreur';
    return 'erreur';
  }
}
// 'ok' | 'aucun' | 'erreur' ; un achat payé mais pas encore confirmé (3 jours au plus chez Google) est confirmé ici
async function restaurerAchat() {
  const P = pluginAchat(); if (!P) return 'erreur';
  try {
    const r = await P.getPurchases({ productType: 'inapp' });
    const a = ((r && r.purchases) || []).find(x => x.productIdentifier === PRODUIT_SUITE && x.purchaseState === '1');
    if (!a) return 'aucun';
    if (a.isAcknowledged === false && a.purchaseToken) { try { await P.acknowledgePurchase({ purchaseToken: a.purchaseToken }); } catch (e) {} }
    acte2Debloquer('achat');
    return 'ok';
  } catch (e) { return 'erreur'; }
}
// au lancement : rend la suite à qui l'a achetée (réinstallation, nouveau téléphone) et suit un paiement en attente
async function verifierAchat() {
  const P = pluginAchat(); if (!P || !achatPlay()) return;
  try {
    P.addListener('transactionUpdated', tr => {
      if (tr && tr.productIdentifier === PRODUIT_SUITE && tr.purchaseState === '1' && !acte2Achete()) restaurerAchat().then(r => { if (r === 'ok' && S && S.screen !== 'title' && !busy && !B) renderStable(); });
    });
  } catch (e) {}
  if (!acte2Achete()) { await restaurerAchat(); return; }
  if (acte2Source() === 'achat') await revoirAchat(P);
}
// achat remboursé : Google Play répond (sans erreur) que l'achat n'existe plus → la suite se referme ;
// sans réseau ou en cas d'erreur, rien ne change (un joueur qui a payé n'est jamais bloqué par une panne)
async function revoirAchat(P) {
  try {
    const r = await P.getPurchases({ productType: 'inapp' });
    if (!r || !Array.isArray(r.purchases)) return;
    if (r.purchases.some(x => x.productIdentifier === PRODUIT_SUITE && x.purchaseState === '1')) return;
    acte2Debloquer(false);
  } catch (e) {}
}
