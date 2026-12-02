import { useSyncExternalStore } from 'react';

/**
 * Adding the site to the home screen.
 * Chrome on Android offers its own prompt (beforeinstallprompt), which we keep
 * for a button; Safari on iPhone has none, so the participant is shown the steps.
 */
let invitation = null;
let installee = false;
const abonnes = new Set();
const prevenir = () => abonnes.forEach((f) => f());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // shown from our button instead of a browser banner
    invitation = e;
    prevenir();
  });
  window.addEventListener('appinstalled', () => {
    installee = true;
    invitation = null;
    prevenir();
  });
}

/** 'installee' | 'bouton' (prompt ready) | 'iphone' | 'menu' (other phones) | 'aucune' (computer) */
function lireEtat() {
  const autonome = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (installee || autonome) return 'installee';
  if (invitation) return 'bouton';
  if (/iPhone|iPad|iPod/.test(window.navigator.userAgent)) return 'iphone';
  // On a computer without the browser's own prompt, there is no home screen to talk about.
  return window.matchMedia?.('(pointer: coarse)').matches ? 'menu' : 'aucune';
}

export function useInstallation() {
  return useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, lireEtat);
}

export async function installer() {
  if (!invitation) return;
  const choix = invitation;
  invitation = null;
  await choix.prompt();
  prevenir();
}
