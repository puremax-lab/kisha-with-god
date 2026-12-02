import { useState } from 'react';
import { installer, useInstallation } from '../lib/installation.js';
import iconeApp from '../assets/icone-app.webp';

const CLE = 'kwg-ecran-accueil-plus-tard';

function lirePlusTard() {
  try { return localStorage.getItem(CLE) === '1'; } catch { return false; }
}

/** Share icon as drawn by Safari, so the step is easy to recognise. */
function IconePartager() {
  return (
    <svg className="icone-texte" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M6 11H5v10h14V11h-1" />
    </svg>
  );
}

/** Invites the participant to keep the app on the phone's home screen. */
export default function EcranAccueil() {
  const etat = useInstallation();
  const [plusTard, setPlusTard] = useState(lirePlusTard);
  if (etat === 'installee' || etat === 'aucune' || plusTard) return null;

  const fermer = () => {
    try { localStorage.setItem(CLE, '1'); } catch { /* the card just comes back next time */ }
    setPlusTard(true);
  };

  return (
    <section className="carte ecran-accueil" aria-labelledby="titre-ecran-accueil">
      <img src={iconeApp} alt="" width="52" height="52" className="ecran-accueil-icone" />
      <div>
        <h2 id="titre-ecran-accueil" className="carte-titre">Garde l'app sur ton écran d'accueil</h2>
        {etat === 'bouton' && (
          <button type="button" className="bouton-principal espace-haut" onClick={installer}>Ajouter à mon écran d'accueil</button>
        )}
        {etat === 'iphone' && (
          <ol className="pas-installation">
            <li>Dans Safari, touche <b>Partager</b> <IconePartager /> en bas de l'écran.</li>
            <li>Choisis <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.</li>
          </ol>
        )}
        {etat === 'menu' && (
          <ol className="pas-installation">
            <li>Ouvre le menu du navigateur <b>⋮</b>.</li>
            <li>Choisis <b>Ajouter à l'écran d'accueil</b> ou <b>Installer l'application</b>.</li>
          </ol>
        )}
        <button type="button" className="lien-discret" onClick={fermer}>Plus tard</button>
      </div>
    </section>
  );
}
