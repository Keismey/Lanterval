/* Lanterval · mise à jour obligatoire (appli Android seulement, pas la version web), comme Pico-Clinic et Oxyblox.
   Au démarrage, l'appli demande à Google Play (extension @capawesome/capacitor-app-update) si une version plus récente
   est proposée. Si oui : fenêtre bloquante « Mise à jour requise », un seul bouton vers la fiche du jeu, et le retour
   du téléphone quitte l'appli. Hors connexion, ou si Play ne répond pas, rien ne bloque.
   Aperçu hors du site public : ?maj=1 dans l'adresse. */

let majRequise = false;
function pluginMaj() {
  const C = window.Capacitor;
  if (!(C && C.isNativePlatform && C.isNativePlatform())) return null;
  return (C.Plugins && C.Plugins.AppUpdate) || null;
}
async function verifierMaj() {
  if (DEBUG && /[?&]maj=1\b/.test(location.search)) { afficherMaj(); return; }
  const P = pluginMaj(); if (!P) return;
  try {
    const info = await P.getAppUpdateInfo();
    if (info && info.updateAvailability === 2) afficherMaj();   // AppUpdateAvailability.UPDATE_AVAILABLE
  } catch (e) { /* pas de Play Store, hors connexion : on laisse jouer */ }
}
function afficherMaj() {
  majRequise = true;
  if ($('#maj')) return;
  const d = document.createElement('div'); d.id = 'maj';
  d.innerHTML = `<div class="sheet" role="alertdialog" aria-modal="true" aria-labelledby="maj-t"><div class="ptitle" id="maj-t">${esc(t('maj.titre'))}</div>
    <p class="ptext">${tx('maj.texte')}</p><div class="acts"><button class="btn main wide" id="maj-ok"><span class="ic">${ic('play')}</span><span class="tx"><span>${esc(t('maj.bouton'))}</span></span></button></div></div>`;
  document.body.appendChild(d);
  d.querySelector('#maj-ok').onclick = () => { SON.bruitage('valider'); const P = pluginMaj(); if (P) P.openAppStore().catch(() => {}); };
  d.querySelector('#maj-ok').focus();
}
