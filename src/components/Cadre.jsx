import Icone from './Icone.jsx';
import logo from '../assets/logo.png';
import { GUIDE_PDF, INSTAGRAM_URL } from '../config.js';
import { effacerAvis, useCompte } from '../lib/sync.js';

export const ONGLETS = [
  { route: 'accueil', libelle: 'Accueil' },
  { route: 'programme', libelle: 'Programme' },
  { route: 'journal', libelle: 'Journal' },
  { route: 'habitudes', libelle: 'Habitudes' },
  { route: 'bilan', libelle: 'Bilan' },
];

/** The frame shared by every tab: name and logo on top, Instagram link, tab bar. */
export default function Cadre({ route, children }) {
  const { avis, session, disponible, pret } = useCompte();
  const visiteur = disponible && pret && !session;
  return (
    <div className="cadre">
      <header className="entete">
        <a href="#/" className="marque" aria-label="Kisha with God, accueil">
          <img src={logo} alt="" className="marque-logo" width="44" height="44" />
          <span className="marque-nom">Kisha with God</span>
        </a>
        <a href="#/profil" className={session ? 'bouton-rond connecte' : visiteur ? 'bouton-rond visiteur' : 'bouton-rond'}
          aria-label={session ? 'Mon profil (connecté·e)' : undefined}>
          <Icone nom="profil" taille={20} />
          {visiteur ? <span>Se connecter</span> : !session && <span className="visuellement-cache">Mon profil</span>}
        </a>
      </header>

      <main className="contenu">
        {avis === 'active' && (
          <div className="carte carte-avis succes" role="status">
            <p>Ton espace est activé. Bienvenue&nbsp;!</p>
            <button type="button" className="lien-discret" onClick={effacerAvis}>Fermer</button>
          </div>
        )}
        {children}
      </main>

      <footer className="pied">
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
          <Icone nom="instagram" taille={16} />
          Kisha with God
        </a>
        <a href={GUIDE_PDF} target="_blank" rel="noopener">Guide (PDF)</a>
        <a href="#/confidentialite">Confidentialité</a>
      </footer>

      <nav className="barre" aria-label="Navigation principale">
        {ONGLETS.map((o) => (
          <a key={o.route} href={`#/${o.route === 'accueil' ? '' : o.route}`}
            className={route === o.route ? 'onglet actif' : 'onglet'}
            aria-current={route === o.route ? 'page' : undefined}>
            <Icone nom={o.route} />
            {o.libelle}
          </a>
        ))}
      </nav>
    </div>
  );
}
