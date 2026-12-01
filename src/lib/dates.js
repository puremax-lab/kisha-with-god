import { PROGRAMME } from '../data/programme.js';

const JOURS_SEMAINE = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

/**
 * The programme day that matches a date: 1 to 31 in December, 1 before the
 * programme starts and 31 after it ends, so the home page always has a day
 * to suggest (nothing is locked, latecomers can start at any time).
 */
export function jourDuProgramme(date = new Date()) {
  const debut = new Date(PROGRAMME.year, PROGRAMME.month, 1);
  const fin = new Date(PROGRAMME.year, PROGRAMME.month, 31);
  if (date < debut) return 1;
  if (date > fin) return 31;
  return date.getDate();
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** "2026-12-01", in local time (not UTC, so late evenings stay on the right day). */
export function dateISO(date) {
  const deux = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}`;
}

export function depuisISO(iso) {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(a, m - 1, j);
}

export function ajouterJours(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

/** "mardi 1er décembre 2026", for any month. */
export function dateComplete(date) {
  const jour = date.getDate() === 1 ? '1er' : String(date.getDate());
  return `${JOURS_SEMAINE[date.getDay()]} ${jour} ${MOIS[date.getMonth()]} ${date.getFullYear()}`;
}

/** "mardi" -> "Mardi", for headings (screen readers get the capital too). */
export const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

/** "mardi 1er décembre" */
export function dateLongue(date) {
  const jour = date.getDate() === 1 ? '1er' : String(date.getDate());
  return `${JOURS_SEMAINE[date.getDay()]} ${jour} décembre`;
}
