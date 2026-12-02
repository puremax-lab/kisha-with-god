import { useSyncExternalStore } from 'react';
import { JOURS_PROGRAMME, PILIERS } from '../data/programme.js';
import { supabase as clientParDefaut } from './supabase.js';

/**
 * The content of the 31 days. The site ships with starter content (Kisha's
 * annex); each day she publishes from her admin space replaces it. A copy
 * of the published days is kept on the phone, so the programme also opens
 * offline.
 */
export const PROGRAMME_ID = 'decembre-2026';
const CACHE = 'kwg-jours-v1';
const COLONNES = 'numero, pilier, titre, passage, questions, action, priere, soir, publie, maj';

let client = clientParDefaut;
let publies = lireCache(); // { [numero]: row }
const abonnes = new Set();

function lireCache() {
  try {
    const lu = JSON.parse(localStorage.getItem(CACHE) || '{}');
    return lu && typeof lu === 'object' && !Array.isArray(lu) ? lu : {};
  } catch {
    return {};
  }
}

function poserPublies(lignes) {
  publies = Object.fromEntries(lignes.map((l) => [l.numero, l]));
  try {
    localStorage.setItem(CACHE, JSON.stringify(publies));
  } catch {
    // offline copy is a convenience only
  }
  joursCaches = null;
  abonnes.forEach((f) => f());
}

/** A starter day with what Kisha wrote on top. */
export function fusionner(depart, ligne) {
  if (!ligne) return depart;
  const pilier = PILIERS.find((p) => p.name === ligne.pilier) || { name: ligne.pilier, fr: '' };
  return {
    ...depart,
    pilier,
    titre: ligne.titre,
    passage: ligne.passage,
    questions: Array.isArray(ligne.questions) ? ligne.questions : depart.questions,
    action: ligne.action,
    priere: ligne.priere,
    soir: ligne.soir,
  };
}

let joursCaches = null;
function lesJours() {
  if (!joursCaches) joursCaches = JOURS_PROGRAMME.map((j) => fusionner(j, publies[j.numero]));
  return joursCaches;
}

/** The 31 days as participants see them. */
export function useJours() {
  return useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, lesJours);
}

/** Fetches the published days (anyone can read them). */
export async function chargerJoursPublies() {
  if (!client) return;
  const { data, error } = await client.from('jours').select(COLONNES).eq('programme', PROGRAMME_ID).eq('publie', true);
  if (!error && data) poserPublies(data);
}

// ---- Admin ----
export async function estAdmin() {
  if (!client) return false;
  const { data, error } = await client.rpc('est_admin');
  return !error && data === true;
}

/** Every row, drafts included (the database only returns them to an admin). */
export async function chargerJoursAdmin() {
  const { data, error } = await client.from('jours').select(COLONNES).eq('programme', PROGRAMME_ID);
  if (error) throw error;
  return Object.fromEntries((data || []).map((l) => [l.numero, l]));
}

export async function enregistrerJour(ligne) {
  const { error } = await client.from('jours').upsert({ ...ligne, programme: PROGRAMME_ID, maj: new Date().toISOString() });
  if (error) throw error;
  await chargerJoursPublies(); // the site shows the change at once
}

/** Starts with the right client (tests pass a fake one). */
export function demarrerContenu(c = clientParDefaut) {
  client = c;
  publies = lireCache();
  joursCaches = null;
  abonnes.forEach((f) => f());
  return chargerJoursPublies();
}
