// Installation sur l'écran d'accueil et fonctionnement hors connexion.
const ua = navigator.userAgent;
export const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const android = /Android/.test(ua);
export const installee = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
// Les liens ouverts depuis une messagerie s'affichent souvent dans une fausse fenêtre, sans installation possible
export const integre = /FBAN|FBAV|Instagram|Snapchat|Line\/|Messenger|LinkedInApp|TikTok|musical_ly/.test(ua) || (android && /; wv\)/.test(ua)) || (ios && !/Safari\//.test(ua) && !installee());
let demande = null, change = () => {};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); demande = e; change(); });
addEventListener('appinstalled', () => { demande = null; change(); });
export const surChangement = f => { change = f; };
export const directe = () => !!demande;
export async function installer() { if (!demande) return false; const d = demande; demande = null; d.prompt(); const r = await d.userChoice; change(); return r.outcome === 'accepted'; }
export function demarrerHorsLigne(dire) {
  navigator.storage?.persist?.().catch(() => {});
  if (!('serviceWorker' in navigator)) return;
  const avait = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(r => { const voir = () => r.update().catch(() => {}); voir(); document.addEventListener('visibilitychange', () => { if (!document.hidden) voir(); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (avait) dire('Nouvelle version prête. Elle s’affichera à la prochaine ouverture.'); });
}
