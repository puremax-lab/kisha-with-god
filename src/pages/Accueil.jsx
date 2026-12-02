import lectrice from '../assets/lectrice.png';
import InvitationCompte from '../components/InvitationCompte.jsx';
import { GUIDE_PDF } from '../config.js';
import { PROGRAMME } from '../data/programme.js';
import { useJours } from '../lib/contenu.js';
import { dateLongue, jourDuProgramme } from '../lib/dates.js';

const PERIMETRE = 2 * Math.PI * 24;

/** Progress ring: days completed out of 31. */
function Anneau({ faits }) {
  const part = (faits / 31) * PERIMETRE;
  return (
    <svg width="58" height="58" viewBox="0 0 58 58" role="img" aria-label={`${faits} jour${faits > 1 ? 's' : ''} terminé${faits > 1 ? 's' : ''} sur 31`}>
      <circle cx="29" cy="29" r="24" fill="none" stroke="var(--sable)" strokeWidth="6" />
      {faits > 0 && (
        <circle cx="29" cy="29" r="24" fill="none" stroke="var(--caramel)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${part} ${PERIMETRE}`} transform="rotate(-90 29 29)" />
      )}
      <text x="29" y="33" textAnchor="middle" className="anneau-texte">{faits}/31</text>
    </svg>
  );
}

export default function Accueil({ faits = 0, departFait = true, invite = false, aujourdhui = new Date() }) {
  const jour = useJours()[jourDuProgramme(aujourdhui) - 1];
  return (
    <>
      <section className="accueil-haut">
        <div>
          <p className="surtitre">Décembre {PROGRAMME.year}</p>
          <h1 className="titre-accueil">
            <span className="titre-concept">{PROGRAMME.nom}</span>{' '}
            {PROGRAMME.title}
          </h1>
          <p className="discret">{PROGRAMME.verse}</p>
        </div>
        <img src={lectrice} alt="Illustration : une jeune femme lit sa Bible, une tasse KWG à côté d'elle"
          className="accueil-illustration" width="150" height="250" />
      </section>

      <p className="accroche">«&nbsp;Et si on n'attendait pas 2027 pour grandir dans notre relation avec Dieu&nbsp;?&nbsp;»</p>

      {!invite && (
      <section className="carte carte-parcours">
        <Anneau faits={faits} />
        <div>
          <h2 className="carte-titre">Mon parcours</h2>
          <p className="discret">
            {faits === 0 ? 'Commence quand tu veux' : `${faits} jour${faits > 1 ? 's' : ''} terminé${faits > 1 ? 's' : ''}`} · aucune pression, à ton rythme
          </p>
        </div>
      </section>
      )}

      {!invite && !departFait && (
        <a href="#/bilan/initial" className="carte invitation">
          <b>Commence par ton bilan de départ</b>
          <span className="discret">Quelques questions pour savoir d'où tu pars. Tu les reliras le 31 décembre.</span>
        </a>
      )}

      <section className="carte-jour" aria-labelledby="titre-jour">
        <p className="carte-jour-date">Aujourd'hui · {dateLongue(jour.date)}</p>
        <h2 id="titre-jour" className="carte-jour-pilier">{jour.pilier.name}</h2>
        <p className="carte-jour-theme">{jour.titre} · {jour.passage}</p>
        <a href={`#/jour/${jour.numero}`} className="bouton-principal">
          {invite ? `Découvrir le jour ${jour.numero}` : faits === 0 ? 'Commencer mon parcours' : 'Continuer mon parcours'}
          <span aria-hidden="true">→</span>
        </a>
      </section>

      {invite && (
        <InvitationCompte titre="Vis ces 31 jours avec ton propre carnet"
          texte="Lis le programme librement. Pour écrire tes réponses, tenir ton journal et suivre ton parcours, crée ton espace." />
      )}

      <details className="guide" open={invite}>
        <summary>Comment ça marche&nbsp;?</summary>
        <ol>
          <li><b>Crée ton espace</b> depuis l'icône du profil, en haut à droite : gratuit et privé.</li>
          <li><b>Chaque jour, ouvre ta fiche</b> : lire, comprendre, t'examiner, agir, prier. Rien n'est obligatoire, tout reste ouvert.</li>
          <li><b>Note tes prières</b> dans le Journal et <b>coche tes habitudes</b>.</li>
          <li><b>Fais le point</b> avec les bilans : au départ, chaque semaine et le 31 décembre.</li>
        </ol>
        <a href={GUIDE_PDF} className="lien" download>Télécharger le guide complet (PDF)</a>
      </details>
    </>
  );
}
