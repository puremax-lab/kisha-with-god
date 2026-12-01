import { useCarnet } from '../lib/carnet.js';
import { synchroniser, useCompte } from '../lib/sync.js';

const MESSAGES = {
  synchro: 'Enregistrement…',
  ok: 'Enregistré ✓',
  'hors-ligne': 'Hors ligne · gardé sur ce téléphone',
  erreur: 'Pas encore envoyé · gardé sur ce téléphone',
};

/**
 * Save indicator shown at the top of the forms. Saving is automatic; with
 * an account, a "Enregistrer" button also sends everything right away.
 */
export default function EtatSauvegarde({ modifie }) {
  const carnet = useCarnet();
  const compte = useCompte();
  let message = '';
  if (!carnet.enregistre) message = 'Impossible d\'enregistrer sur ce téléphone';
  else if (compte.session && compte.statut !== 'local') message = MESSAGES[compte.statut];
  else if (modifie) message = compte.session ? 'Enregistré ✓' : 'Enregistré sur ce téléphone ✓';
  const probleme = !carnet.enregistre || compte.statut === 'erreur' || compte.statut === 'hors-ligne';

  return (
    <span className="etat-sauvegarde">
      <span className={probleme ? 'sauvegarde erreur' : 'sauvegarde'} role="status">{message}</span>
      {compte.session && (
        <button type="button" className="bouton-enregistrer" onClick={() => synchroniser()}
          disabled={compte.statut === 'synchro'}>Enregistrer</button>
      )}
    </span>
  );
}
