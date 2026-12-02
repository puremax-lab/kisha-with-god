import lectrice from '../assets/lectrice.webp';
import Passage from '../components/Passage.jsx';
import EcranAccueil from '../components/EcranAccueil.jsx';
import GuideRapide from '../components/GuideRapide.jsx';
import InvitationCompte from '../components/InvitationCompte.jsx';
import { PROGRAMME } from '../data/programme.js';
import { useJours } from '../lib/contenu.js';
import { dateISO, dateLongue, jourDuProgramme } from '../lib/dates.js';
import { useEffect } from 'react';
import { rappelDuJour } from '../data/encouragements.js';
import { feliciter } from '../lib/felicitation.js';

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

const CLE_RAPPEL = 'kwg-rappel';

/** During the programme, once a day: today's day is not finished yet. */
function useRappel(actif, aujourdhui, numero) {
  useEffect(() => {
    const iso = dateISO(aujourdhui);
    const pendant = aujourdhui.getFullYear() === PROGRAMME.year && aujourdhui.getMonth() === PROGRAMME.month;
    if (!actif || !pendant) return;
    try {
      if (localStorage.getItem(CLE_RAPPEL) === iso) return;
      localStorage.setItem(CLE_RAPPEL, iso);
    } catch {
      return; // without storage it would come back on every visit
    }
    feliciter(rappelDuJour(numero), { siLibre: true });
  }, [actif, aujourdhui, numero]);
}

export default function Accueil({ faits = 0, departFait = true, invite = false, rappel = false, aujourdhui = new Date() }) {
  const jour = useJours()[jourDuProgramme(aujourdhui) - 1];
  useRappel(rappel, aujourdhui, jour.numero);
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
        <p className="carte-jour-theme">{jour.titre} · <Passage texte={jour.passage} /></p>
        <a href={`#/jour/${jour.numero}`} className="bouton-principal">
          {invite ? `Découvrir le jour ${jour.numero}` : faits === 0 ? 'Commencer mon parcours' : 'Continuer mon parcours'}
          <span aria-hidden="true">→</span>
        </a>
      </section>

      {invite && (
        <InvitationCompte titre="Vis ces 31 jours avec ton propre carnet"
          texte="Lis le programme librement. Pour écrire tes réponses, tenir ton journal et suivre ton parcours, crée ton espace." />
      )}

      <EcranAccueil />

      <GuideRapide />
    </>
  );
}
