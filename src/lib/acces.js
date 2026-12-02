import { useCompte } from './sync.js';

/**
 * What the visitor may do:
 * - 'ecrire': signed in (or accounts switched off: everything stays on the phone);
 * - 'invite': not signed in, reads the programme and is invited to create a space;
 * - 'attente': Supabase has not said yet (a split second at start-up).
 */
export function useAcces() {
  const compte = useCompte();
  if (!compte.disponible) return 'ecrire';
  if (!compte.pret) return 'attente';
  return compte.session ? 'ecrire' : 'invite';
}

/** A route to come back to after signing in, kept to known characters only. */
export function retourSur(retour) {
  return typeof retour === 'string' && retour.length <= 40 && /^([a-z0-9-]+(\/[a-z0-9-]+)*)?$/i.test(retour)
    ? retour : '';
}
