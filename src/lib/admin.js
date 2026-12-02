import { useEffect, useState } from 'react';
import { estAdmin } from './contenu.js';
import { useCompte } from './sync.js';

/**
 * 'chargement', 'non-connecte', 'refuse' or 'ok'. The database checks the
 * admin rights again on every write: this only decides what to show.
 */
export function useAdmin() {
  const compte = useCompte();
  const userId = compte.session?.user.id ?? null;
  const [verifie, setVerifie] = useState({ userId: null, admin: false });

  useEffect(() => {
    if (!userId) return undefined;
    let actif = true;
    estAdmin().then((admin) => { if (actif) setVerifie({ userId, admin }); });
    return () => { actif = false; };
  }, [userId]);

  if (!compte.disponible || !userId) return 'non-connecte';
  if (verifie.userId !== userId) return 'chargement';
  return verifie.admin ? 'ok' : 'refuse';
}
