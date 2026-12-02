import { retourSur } from '../lib/acces.js';

/**
 * Shown where writing starts, to a visitor without a space.
 * `retour` is the page to come back to once the space is created.
 */
export default function InvitationCompte({
  titre = 'Crée ton espace pour écrire',
  texte = 'Tes réponses, ton journal et tes habitudes ont besoin d\'un espace à toi pour être gardés.',
  retour = '',
  compacte = false,
}) {
  const r = retourSur(retour);
  const suite = r ? `retour=${encodeURIComponent(r)}` : '';
  return (
    <section className={compacte ? 'invitation-compte compacte' : 'invitation-compte'} aria-label={titre}>
      <p className="invitation-titre">{titre}</p>
      <p>{texte}</p>
      {!compacte && (
        <ul className="avantages">
          <li>Gratuit, en une minute</li>
          <li>Privé : personne d'autre ne peut lire ce que tu écris</li>
          <li>Tu retrouves tout sur ton téléphone comme sur ton ordinateur</li>
        </ul>
      )}
      <a href={`#/profil?inscription=1${suite ? `&${suite}` : ''}`} className="bouton-principal centre-contenu">
        Créer mon espace
      </a>
      <a href={`#/profil${suite ? `?${suite}` : ''}`} className="lien">J'ai déjà un espace : me connecter</a>
    </section>
  );
}
