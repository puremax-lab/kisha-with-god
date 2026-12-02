import { useSyncExternalStore } from 'react';
import { supabase as clientParDefaut } from './supabase.js';
import {
  appliquerDistants, clesDuCarnet, lireCarnet, marquerSynchro, surChangement, valeurDe, viderCarnet,
} from './carnet.js';

/**
 * Decides what to do with each element, comparing the phone and the server.
 * Pure function, so the rules can be tested on their own:
 * - the most recent version of an element wins;
 * - an element deleted on this phone is not taken back from the server;
 * - an element missing online that has not changed here since the last sync
 *   was deleted on another device, so it goes here too.
 */
export function planifier(carnet, distants) {
  const enLigne = new Map(distants.map((d) => [d.cle, { valeur: d.valeur, maj: Date.parse(d.maj) }]));
  const supprimes = new Set(carnet.supprimes);
  const aAppliquer = [];
  const aPousser = [];
  const aRetirer = [];

  for (const [cle, d] of enLigne) {
    if (supprimes.has(cle)) continue;
    const local = carnet.meta[cle] || 0;
    if (local > d.maj) aPousser.push(cle);
    else if (local < d.maj) aAppliquer.push({ cle, valeur: d.valeur, maj: d.maj });
  }
  for (const cle of clesDuCarnet(carnet)) {
    if (enLigne.has(cle) || supprimes.has(cle)) continue;
    const local = carnet.meta[cle] || 0;
    // ">=": a change made in the same millisecond as the last sync began may
    // have been missed by it; sending it twice is harmless, dropping it is not.
    if (carnet.derniereSynchro === 0 || local >= carnet.derniereSynchro) aPousser.push(cle);
    else aRetirer.push(cle);
  }
  return { aAppliquer, aPousser, aRetirer };
}

// ---- State shown on screen ----
let etat = {
  disponible: Boolean(clientParDefaut), // false when the site has no Supabase settings
  session: null,
  pret: false, // true once Supabase has said whether someone is signed in
  statut: 'local', // 'local' | 'synchro' | 'ok' | 'hors-ligne' | 'erreur'
  recuperation: false, // arrived from a "reset my password" email
  avis: null, // 'active' | 'lien-expire': result of a link opened from an email
};
const abonnes = new Set();
function poser(modif) {
  etat = { ...etat, ...modif };
  abonnes.forEach((f) => f());
}

/** Current account state, outside React (tests, start-up code). */
export function lireCompte() {
  return etat;
}

export function useCompte() {
  return useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => etat);
}

let client = clientParDefaut;
let enCours = null;
let encore = false;
let minuterie = null;

/** Sends and receives the notebook. Safe to call often. */
export async function synchroniser() {
  const session = etat.session;
  if (!client || !session) return false;
  if (enCours) {
    encore = true; // a change arrived meanwhile: run again afterwards
    return enCours;
  }
  enCours = (async () => {
    poser({ statut: 'synchro' });
    const debut = Date.now();
    try {
      const moi = session.user.id;
      if (lireCarnet().proprietaire && lireCarnet().proprietaire !== moi) viderCarnet(); // another account's notebook

      const { data, error } = await client.from('carnet').select('cle, valeur, maj');
      if (error) throw error;
      const plan = planifier(lireCarnet(), data || []);
      appliquerDistants(plan.aAppliquer, plan.aRetirer);

      const carnet = lireCarnet();
      const lignes = plan.aPousser
        .map((cle) => ({ cle, valeur: valeurDe(carnet, cle) }))
        .filter((l) => l.valeur !== undefined)
        .map((l) => ({ user_id: moi, cle: l.cle, valeur: l.valeur, maj: new Date(carnet.meta[l.cle] || debut).toISOString() }));
      if (lignes.length) {
        const { error: e } = await client.from('carnet').upsert(lignes);
        if (e) throw e;
      }
      const supprimes = [...carnet.supprimes];
      if (supprimes.length) {
        const { error: e } = await client.from('carnet').delete().in('cle', supprimes);
        if (e) throw e;
      }
      marquerSynchro(debut, moi, supprimes);
      poser({ statut: 'ok', detail: null });
      return true;
    } catch (erreur) {
      const horsLigne = typeof navigator !== 'undefined' && navigator.onLine === false;
      // Kept for the profile page, so a problem can be reported precisely.
      const detail = [erreur?.code, erreur?.message].filter(Boolean).join(' · ') || String(erreur);
      if (!horsLigne) console.error('Synchronisation impossible :', erreur);
      poser({ statut: horsLigne ? 'hors-ligne' : 'erreur', detail });
      return false;
    } finally {
      enCours = null;
      if (encore) {
        encore = false;
        programmer();
      }
    }
  })();
  return enCours;
}

/** Sync a moment after the last keystroke, not on every letter. */
function programmer() {
  clearTimeout(minuterie);
  if (etat.session) minuterie = setTimeout(synchroniser, 1200);
}

// ---- Account ----
const adresseDuSite = () => `${window.location.origin}${window.location.pathname}`;

export async function seConnecter(email, motDePasse) {
  const { error } = await client.auth.signInWithPassword({ email, password: motDePasse });
  if (error) throw error;
}

/** Returns true when the account still has to be confirmed by email. */
export async function creerCompte(email, motDePasse) {
  const { data, error } = await client.auth.signUp({
    email, password: motDePasse, options: { emailRedirectTo: adresseDuSite() },
  });
  if (error) throw error;
  return !data.session;
}

export async function demanderNouveauMotDePasse(email) {
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: adresseDuSite() });
  if (error) throw error;
}

/** Sends the confirmation email again (Supabase allows one per minute). */
export async function renvoyerEmail(email) {
  const { error } = await client.auth.resend({ type: 'signup', email, options: { emailRedirectTo: adresseDuSite() } });
  if (error) throw error;
}

/**
 * Checks the code written in the email. Works on any device, unlike the
 * browser-bound PKCE link: the email can be read on a computer and the code
 * typed on the phone. `type` is 'email' (new account) or 'recovery'.
 */
export async function verifierCode(email, code, type) {
  const { error } = await client.auth.verifyOtp({ email, token: code.replace(/\s/g, ''), type });
  if (error) throw error;
  if (type === 'recovery') poser({ recuperation: true });
}

/**
 * The links in our email templates carry a one-time "token_hash"
 * (see supabase/emails/). Unlike the default PKCE link, it does not depend on
 * the browser the account was created in.
 */
export async function traiterLienEmail() {
  const params = new URLSearchParams(window.location.search);
  const tokenHash = params.get('token_hash');
  const type = params.get('type');
  if (!client || !tokenHash || !type) return;
  // The token can only be used once: remove it from the address right away.
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);
  const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) {
    poser({ avis: 'lien-expire' });
    window.location.hash = '#/profil';
  } else if (type === 'recovery') {
    poser({ recuperation: true });
    window.location.hash = '#/profil';
  } else {
    poser({ avis: 'active' });
    window.location.hash = '#/';
  }
}

export function effacerAvis() {
  poser({ avis: null });
}

export async function changerMotDePasse(motDePasse) {
  const { error } = await client.auth.updateUser({ password: motDePasse });
  if (error) throw error;
  poser({ recuperation: false });
}

/**
 * Last sync, then the notebook leaves this phone (it may be shared).
 * If that last sync fails, nothing is erased: the participant is told,
 * unless she explicitly chooses to leave anyway (`forcer`).
 */
export async function seDeconnecter({ forcer = false } = {}) {
  clearTimeout(minuterie);
  if (enCours) await enCours; // a sync already running may have missed the latest changes…
  const envoye = await synchroniser(); // …so run a fresh one
  if (!envoye && !forcer) {
    const erreur = new Error('Les dernières réponses ne sont pas encore envoyées.');
    erreur.code = 'non-envoye';
    throw erreur;
  }
  await client.auth.signOut();
  viderCarnet();
}

/** Deletes the account and, with it, every row of the notebook. */
export async function supprimerCompte() {
  const { error } = await client.rpc('supprimer_mon_compte');
  if (error) throw error;
  await client.auth.signOut();
  viderCarnet();
}

/** Starts listening to the session. Called once at start-up. */
export function demarrerSynchro(c = clientParDefaut) {
  client = c;
  // Supabase sends the existing session right away (INITIAL_SESSION).
  poser({ disponible: Boolean(c), pret: !c, session: null, statut: 'local', recuperation: false, avis: null });
  if (!c) return () => {};
  // Supabase answers from this phone's storage, so this only guards against a stuck start.
  const secours = setTimeout(() => poser({ pret: true }), 3000);
  const { data } = c.auth.onAuthStateChange((evenement, session) => {
    clearTimeout(secours);
    poser({
      pret: true,
      session,
      statut: session ? etat.statut : 'local',
      ...(evenement === 'PASSWORD_RECOVERY' ? { recuperation: true } : {}),
    });
    if (session && (evenement === 'SIGNED_IN' || evenement === 'INITIAL_SESSION')) {
      setTimeout(synchroniser, 0); // outside the auth callback, as Supabase advises
    }
    if (evenement === 'PASSWORD_RECOVERY') window.location.hash = '#/profil';
  });
  const arreterChangements = surChangement(programmer);
  const enLigne = () => synchroniser();
  window.addEventListener('online', enLigne);
  traiterLienEmail();
  return () => {
    clearTimeout(secours);
    data.subscription.unsubscribe();
    arreterChangements();
    window.removeEventListener('online', enLigne);
  };
}
