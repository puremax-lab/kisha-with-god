import { GUIDE_PDF } from '../config.js';
import { typo } from '../lib/typo.js';
import espace from '../assets/guide/espace.webp';
import code from '../assets/guide/code.webp';
import jour from '../assets/guide/jour.webp';
import fiche from '../assets/guide/fiche.webp';
import terminer from '../assets/guide/terminer.webp';

// Captures of the real screens (phone size), see guide/README.md to redo them.
const ETAPES = [
  { image: espace, titre: 'Crée ton espace', texte: 'Touche « Se connecter » en haut, puis « Créer mon espace ».' },
  { image: code, titre: 'Entre le code', texte: 'Tape le code reçu par e-mail. Ton espace est prêt.' },
  { image: jour, titre: 'Ouvre le jour', texte: 'Sur l\'accueil, touche le jour d\'aujourd\'hui.' },
  { image: fiche, titre: 'Réponds à ton rythme', texte: 'Écris ce que tu veux : tout s\'enregistre tout seul.' },
  { image: terminer, titre: 'Termine ta journée', texte: 'Ton parcours avance sur l\'accueil.' },
];

/** "How it works", closed by default: five steps, each with a capture. */
export default function GuideRapide() {
  return (
    <details className="guide">
      <summary>Comment ça marche&nbsp;?</summary>
      <ol className="guide-etapes">
        {ETAPES.map((e) => (
          <li key={e.titre}>
            <p className="guide-titre">{e.titre}</p>
            <p className="discret">{typo(e.texte)}</p>
            <img src={e.image} alt="" loading="lazy" className="guide-image" />
          </li>
        ))}
      </ol>
      <p className="discret">Journal, habitudes et bilans : en bas de l'écran, quand tu veux.</p>
      <a href={GUIDE_PDF} className="lien" target="_blank" rel="noopener">Ouvrir le guide en PDF</a>
    </details>
  );
}
