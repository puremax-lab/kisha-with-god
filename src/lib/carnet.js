import { useSyncExternalStore } from 'react';
import { HABITUDES_PROPOSEES } from '../data/habitudes.js';

/**
 * The participant's notebook: day sheet answers, finished days, journal,
 * habits and reviews. A copy always lives on the phone (localStorage), so
 * the site is instant and works offline; with an account, sync.js copies it
 * to Supabase element by element.
 *
 * Elements are addressed by a key: "reponses:3", "faits", "journal:<id>",
 * "habitudes", "coches:2026-12-02", "mots:2026-12-02", "bilans:initial".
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
    // Sync bookkeeping
    meta: {}, // { [key]: time of the last change on this device (ms) }
    supprimes: [], // keys deleted here, still to delete online
    derniereSynchro: 0, // ms
    proprietaire: null, // account id the notebook was last synced with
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
      const ok = Array.isArray(attendu) ? Array.isArray(valeur)
        : estObjet(attendu) ? estObjet(valeur)
        : typeof valeur === typeof attendu || (attendu === null && typeof valeur === 'string');
      if (ok) base[cle] = valeur;
    }
  } catch {
    // unreadable storage: start from an empty notebook
  }
  return { ...base, enregistre: true };
}

let etat = charger();
const abonnes = new Set();
const ecouteursChangement = new Set();

function ecrire(suivant) {
  const { enregistre: _ignore, ...donnees } = suivant;
  let enregistre = true;
  try {
    localStorage.setItem(CLE, JSON.stringify(donnees));
  } catch {
    enregistre = false; // private browsing or full storage: say so on screen
  }
  etat = { ...donnees, enregistre };
  abonnes.forEach((f) => f());
}

/** A change made by the participant: the keys are stamped and queued for sync. */
function changer(modif, cles) {
  const maintenant = Date.now();
  const meta = { ...etat.meta };
  for (const c of cles) meta[c] = maintenant;
  ecrire({ ...etat, ...modif, meta, supprimes: etat.supprimes.filter((c) => !cles.includes(c)) });
  ecouteursChangement.forEach((f) => f());
}

export const nouvelId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

// ---- Day sheets ----
export function ecrireReponse(jour, cle, valeur) {
  changer({ reponses: { ...etat.reponses, [jour]: { ...etat.reponses[jour], [cle]: valeur } } }, [`reponses:${jour}`]);
}

/** Finishing a day is voluntary and can be undone. */
export function basculerFait(jour) {
  const faits = etat.faits.includes(jour)
    ? etat.faits.filter((j) => j !== jour)
    : [...etat.faits, jour].sort((a, b) => a - b);
  changer({ faits }, ['faits']);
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
  }, [`journal:${entree.id}`]);
}

export function supprimerEntree(id) {
  const cle = `journal:${id}`;
  const meta = { ...etat.meta };
  delete meta[cle];
  ecrire({ ...etat, journal: etat.journal.filter((e) => e.id !== id), meta, supprimes: [...etat.supprimes, cle] });
  ecouteursChangement.forEach((f) => f());
}

// ---- Habits ----
export function basculerCoche(date, habitudeId) {
  const du = etat.coches[date] || [];
  const suivant = du.includes(habitudeId) ? du.filter((id) => id !== habitudeId) : [...du, habitudeId];
  changer({ coches: { ...etat.coches, [date]: suivant } }, [`coches:${date}`]);
}

export function ajouterHabitude(nom, depuis) {
  changer({ habitudes: [...etat.habitudes, { id: nouvelId(), nom: nom.trim(), actif: true, depuis }] }, ['habitudes']);
}

export function modifierHabitude(id, modif) {
  changer({ habitudes: etat.habitudes.map((h) => (h.id === id ? { ...h, ...modif } : h)) }, ['habitudes']);
}

export function ecrireMot(date, cle, valeur) {
  changer({ mots: { ...etat.mots, [date]: { ...etat.mots[date], [cle]: valeur } } }, [`mots:${date}`]);
}

// ---- Reviews ----
export function ecrireBilan(bilan, cle, valeur) {
  if (bilan === 'reflexion') {
    changer({ bilans: { ...etat.bilans, reflexion: valeur } }, ['bilans:reflexion']);
    return;
  }
  changer({ bilans: { ...etat.bilans, [bilan]: { ...etat.bilans[bilan], [cle]: valeur } } }, [`bilans:${bilan}`]);
}

export function bilanCommence(carnet, bilan) {
  return Object.values(carnet.bilans[bilan] || {}).some(rempli);
}

// ---- Elements, for sync ----
function couper(cle) {
  const i = cle.indexOf(':');
  return i === -1 ? [cle, null] : [cle.slice(0, i), cle.slice(i + 1)];
}

/** Every key the notebook holds. */
export function clesDuCarnet(carnet) {
  return [
    ...Object.keys(carnet.reponses).map((j) => `reponses:${j}`),
    'faits',
    ...carnet.journal.map((e) => `journal:${e.id}`),
    'habitudes',
    ...Object.keys(carnet.coches).map((d) => `coches:${d}`),
    ...Object.keys(carnet.mots).map((d) => `mots:${d}`),
    ...Object.keys(carnet.bilans).map((b) => `bilans:${b}`),
  ];
}

export function valeurDe(carnet, cle) {
  const [type, id] = couper(cle);
  switch (type) {
    case 'reponses': return carnet.reponses[id];
    case 'faits': return carnet.faits;
    case 'journal': return carnet.journal.find((e) => e.id === id);
    case 'habitudes': return carnet.habitudes;
    case 'coches': return carnet.coches[id];
    case 'mots': return carnet.mots[id];
    case 'bilans': return carnet.bilans[id];
    default: return undefined;
  }
}

function avecValeur(carnet, cle, valeur) {
  const [type, id] = couper(cle);
  const sans = valeur === undefined;
  const dans = (objet) => {
    const suite = { ...objet };
    if (sans) delete suite[id]; else suite[id] = valeur;
    return suite;
  };
  switch (type) {
    case 'reponses': return { ...carnet, reponses: dans(carnet.reponses) };
    case 'faits': return Array.isArray(valeur) ? { ...carnet, faits: valeur } : carnet;
    case 'journal': {
      const autres = carnet.journal.filter((e) => e.id !== id);
      return { ...carnet, journal: sans || !estObjet(valeur) ? autres : [valeur, ...autres] };
    }
    case 'habitudes': return Array.isArray(valeur) ? { ...carnet, habitudes: valeur } : carnet;
    case 'coches': return { ...carnet, coches: dans(carnet.coches) };
    case 'mots': return { ...carnet, mots: dans(carnet.mots) };
    case 'bilans': return { ...carnet, bilans: dans(carnet.bilans) };
    default: return carnet; // unknown key from a newer version: ignored
  }
}

/**
 * Applies what came from the server, without stamping it as a local change.
 * `recus`: [{ cle, valeur, maj }], `retires`: keys deleted on another device.
 */
export function appliquerDistants(recus, retires = []) {
  let suivant = etat;
  const meta = { ...etat.meta };
  for (const { cle, valeur, maj } of recus) {
    suivant = avecValeur(suivant, cle, valeur);
    meta[cle] = maj;
  }
  for (const cle of retires) {
    suivant = avecValeur(suivant, cle, undefined);
    delete meta[cle];
  }
  ecrire({ ...suivant, meta });
}

/** After a successful sync. Keys changed since `debut` stay queued. */
export function marquerSynchro(debut, proprietaire, supprimesEnvoyes) {
  ecrire({
    ...etat,
    derniereSynchro: debut,
    proprietaire,
    supprimes: etat.supprimes.filter((c) => !supprimesEnvoyes.includes(c)),
  });
}

/** Back to an empty notebook (sign-out on a shared phone, deleted account). */
export function viderCarnet() {
  try {
    localStorage.removeItem(CLE);
  } catch {
    // nothing to remove
  }
  etat = { ...vide(), enregistre: true };
  abonnes.forEach((f) => f());
}

/** The notebook as the participant can download it (without sync bookkeeping). */
export function exporterCarnet(carnet = etat) {
  const { reponses, faits, journal, habitudes, coches, mots, bilans } = carnet;
  return { reponses, faits, journal, habitudes, coches, mots, bilans };
}

// ---- React and listeners ----
function sAbonner(f) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export function useCarnet() {
  return useSyncExternalStore(sAbonner, () => etat);
}

export const lireCarnet = () => etat;

/** Called after each change made by the participant (used to schedule a sync). */
export function surChangement(f) {
  ecouteursChangement.add(f);
  return () => ecouteursChangement.delete(f);
}

/** Tests only: read the storage again. */
export function rechargerCarnet() {
  etat = charger();
  abonnes.forEach((f) => f());
}
