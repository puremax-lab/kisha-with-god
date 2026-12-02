import { useSyncExternalStore } from 'react';

/**
 * The encouragement pop-up currently shown (null when none), shared by every
 * page: a page asks for it, the frame displays it.
 */
let actuelle = null;
const abonnes = new Set();

function poser(message) {
  actuelle = message;
  abonnes.forEach((f) => f());
}

/** Shows a message. With `siLibre`, it never replaces one already on screen. */
export function feliciter(message, { siLibre = false } = {}) {
  if (siLibre && actuelle) return false;
  poser(message);
  return true;
}

export const fermerFelicitation = () => poser(null);

export function useFelicitation() {
  return useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => actuelle);
}

// Some messages are shown only once (a review, the habits of a day).
const CLE_VUS = 'kwg-felicitations-vues';

function lireVus() {
  try { return JSON.parse(localStorage.getItem(CLE_VUS)) || []; } catch { return []; }
}

/** Shows the message the first time `cle` is reached on this phone. */
export function feliciterUneFois(cle, message) {
  const vus = lireVus();
  if (vus.includes(cle)) return;
  try { localStorage.setItem(CLE_VUS, JSON.stringify([...vus, cle])); } catch { /* shown again next time */ }
  poser(message);
}
