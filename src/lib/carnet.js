import { useSyncExternalStore } from 'react';
import { HABITUDES_PROPOSEES } from '../data/habitudes.js';

/**
 * The participant's notebook: day sheet answers, finished days, journal,
 * habits and reviews. For now it lives on the phone (localStorage); step 4
 * adds an account so it follows the participant from one device to another.
 */
const CLE = 'kwg-carnet-v1';

function vide() {
  return {
    reponses: {}, // { [day]: { [questionId]: text, lu: bool } }
    faits: [], // finished days
    journal: [], // [{ id, date, titre, texte, categorie }]
    habitudes: HABITUDES_PROPOSEES.map((h) => ({ ...h })), // [{ id, nom, actif, depuis }]
    coches: {}, // { 'YYYY-MM-DD': [habitId] }
    mots: {}, // { 'YYYY-MM-DD': { mot, definition, passage, pourMoi } }
    bilans: {}, // { initial: {...}, 'semaine-1': {...}, final: {...}, reflexion: text }
  };
}

const estObjet = (v) => v && typeof v === 'object' && !Array.isArray(v);

function charger() {
  const base = vide();
  try {
    const texte = localStorage.getItem(CLE);
    const lu = texte ? JSON.parse(texte) : {};
    for (const cle of Object.keys(base)) {
      const attendu = base[cle];
      const valeur = lu[cle];
      if (Array.isArray(attendu) ? Array.isArray(valeur) : estObjet(valeur)) base[cle] = valeur;
    }
  } catch {
    // unreadable storage: start from an empty notebook
  }
  return { ...base, enregistre: true };
}

let etat = charger();
const abonnes = new Set();

function changer(modif) {
  const { enregistre: _ancien, ...donnees } = { ...etat, ...modif };
  let enregistre = true;
  try {
    localStorage.setItem(CLE, JSON.stringify(donnees));
  } catch {
    enregistre = false; // private browsing or full storage: say so on screen
  }
  etat = { ...donnees, enregistre };
  abonnes.forEach((f) => f());
}

export const nouvelId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

// ---- Day sheets ----
export function ecrireReponse(jour, cle, valeur) {
  changer({ reponses: { ...etat.reponses, [jour]: { ...etat.reponses[jour], [cle]: valeur } } });
}

/** Finishing a day is voluntary and can be undone. */
export function basculerFait(jour) {
  const faits = etat.faits.includes(jour)
    ? etat.faits.filter((j) => j !== jour)
    : [...etat.faits, jour].sort((a, b) => a - b);
  changer({ faits });
}

const rempli = (v) => v === true || (typeof v === 'string' && v.trim() !== '');

/** 'fait' (finished), 'en-cours' (started) or 'a-faire' (not started). */
export function statutJour(carnet, jour) {
  if (carnet.faits.includes(jour)) return 'fait';
  return Object.values(carnet.reponses[jour] || {}).some(rempli) ? 'en-cours' : 'a-faire';
}

// ---- Journal ----
export function enregistrerEntree(entree) {
  const existe = etat.journal.some((e) => e.id === entree.id);
  changer({
    journal: existe ? etat.journal.map((e) => (e.id === entree.id ? entree : e)) : [entree, ...etat.journal],
  });
}

export function supprimerEntree(id) {
  changer({ journal: etat.journal.filter((e) => e.id !== id) });
}

// ---- Habits ----
export function basculerCoche(date, habitudeId) {
  const du = etat.coches[date] || [];
  const suivant = du.includes(habitudeId) ? du.filter((id) => id !== habitudeId) : [...du, habitudeId];
  changer({ coches: { ...etat.coches, [date]: suivant } });
}

export function ajouterHabitude(nom, depuis) {
  changer({ habitudes: [...etat.habitudes, { id: nouvelId(), nom: nom.trim(), actif: true, depuis }] });
}

export function modifierHabitude(id, modif) {
  changer({ habitudes: etat.habitudes.map((h) => (h.id === id ? { ...h, ...modif } : h)) });
}

export function ecrireMot(date, cle, valeur) {
  changer({ mots: { ...etat.mots, [date]: { ...etat.mots[date], [cle]: valeur } } });
}

// ---- Reviews ----
export function ecrireBilan(bilan, cle, valeur) {
  if (bilan === 'reflexion') {
    changer({ bilans: { ...etat.bilans, reflexion: valeur } });
    return;
  }
  changer({ bilans: { ...etat.bilans, [bilan]: { ...etat.bilans[bilan], [cle]: valeur } } });
}

export function bilanCommence(carnet, bilan) {
  return Object.values(carnet.bilans[bilan] || {}).some(rempli);
}

// ---- React ----
function sAbonner(f) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export function useCarnet() {
  return useSyncExternalStore(sAbonner, () => etat);
}

/** Tests only: read the storage again. */
export function rechargerCarnet() {
  etat = charger();
  abonnes.forEach((f) => f());
}
