import { useState } from 'react';
import Passage from '../components/Passage.jsx';
import { useJours } from '../lib/contenu.js';
import { dateLongue } from '../lib/dates.js';
import { basculerFait, ecrireReponse, useCarnet } from '../lib/carnet.js';
import EtatSauvegarde from '../components/EtatSauvegarde.jsx';
import InvitationCompte from '../components/InvitationCompte.jsx';
import { useAcces } from '../lib/acces.js';
import { JEUNE, PROGRAMME } from '../data/programme.js';
import { typo } from '../lib/typo.js';
import { messageDuJour } from '../data/encouragements.js';
import { feliciter } from '../lib/felicitation.js';

const rempli = (v) => typeof v === 'string' && v.trim() !== '';

/** One numbered step: the circle fills in once the step has been done. */
function Etape({ numero, fait, titre, children }) {
  return (
    <section className="etape" aria-labelledby={`etape-${numero}`}>
      <span className={fait ? 'etape-num fait' : 'etape-num'} aria-hidden="true">{numero}</span>
      <div className="etape-corps">
        <h2 id={`etape-${numero}`} className="etape-titre">
          {titre}{fait && <span className="visuellement-cache"> (fait)</span>}
        </h2>
        {children}
      </div>
    </section>
  );
}

function Champ({ id, label, valeur, onChange, lecture, placeholder = 'Écris ici, rien n\'est obligatoire' }) {
  // Without a space, the question is shown to think about, with nowhere to type.
  if (lecture) return <p className="question-lecture">{typo(label)}</p>;
  return (
    <div className="champ-bloc">
      <label htmlFor={id} className="champ-label">{typo(label)}</label>
      <textarea id={id} className="champ-carnet" rows={2} value={valeur || ''} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/**
 * A day sheet. With `apercu` (a day being written in the admin space), it
 * shows that content instead, and nothing typed in it is saved.
 */
export default function Jour({ numero, apercu = null }) {
  const carnet = useCarnet();
  const [modifie, setModifie] = useState(false);
  const jours = useJours();
  const acces = useAcces();
  const lecture = !apercu && acces === 'invite';
  const jour = apercu || jours[numero - 1];
  const reponses = apercu ? {} : carnet.reponses[numero] || {};
  const termine = carnet.faits.includes(numero);

  const ecrire = (cle, valeur) => {
    if (apercu) return;
    ecrireReponse(numero, cle, valeur);
    setModifie(true);
  };
  const terminer = () => {
    basculerFait(numero);
    if (!termine) feliciter(messageDuJour(numero, carnet.faits.length + 1));
  };
  const comprendre = jour.questions.filter((q) => q.etape === 'comprendre');
  const examiner = jour.questions.filter((q) => q.etape === 'examiner');

  return (
    <article className="fiche">
      {apercu ? (
        <p className="avertissement">Aperçu : c'est ce que verront les participants. Rien de ce que tu tapes ici n'est enregistré.</p>
      ) : (
        <div className="fiche-haut">
          <a href="#/programme" className="retour" aria-label="Retour au programme">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </a>
          <span className="fiche-numero">Day {String(numero).padStart(2, '0')} / 31</span>
          {!lecture && <EtatSauvegarde modifie={modifie} />}
        </div>
      )}

      <p className="discret fiche-date">{dateLongue(jour.date)} · {jour.pilier.name}</p>
      <h1 className="titre-fiche">{typo(jour.titre)}</h1>
      {acces === 'invite' && !apercu && (
        <InvitationCompte compacte retour={`jour/${numero}`} titre="Envie d'écrire tes réponses ?"
          texte="Crée ton espace : c'est gratuit, et personne d'autre ne peut lire ce que tu écris." />
      )}

      {jour.jeune && (
        <aside className="temps-a-part" aria-label={JEUNE.titre}>
          <p className="temps-a-part-titre">{JEUNE.titre}</p>
          <p>{typo(JEUNE.texte)}</p>
        </aside>
      )}

      <div className="etapes">
        <Etape numero={1} titre="Lire" fait={reponses.lu === true}>
          <p className="etape-texte"><Passage texte={jour.passage} /></p>
          <p className="discret version-bible">Bible {PROGRAMME.bible}</p>
          {!lecture && (
            <label className="case-lu">
              <input type="checkbox" checked={reponses.lu === true} onChange={(e) => ecrire('lu', e.target.checked)} />
              J'ai lu le passage
            </label>
          )}
        </Etape>

        <Etape numero={2} titre="Comprendre" fait={comprendre.some((q) => rempli(reponses[q.id]))}>
          {comprendre.map((q) => (
            <Champ key={q.id} id={`q-${numero}-${q.id}`} label={q.texte} valeur={reponses[q.id]} onChange={(v) => ecrire(q.id, v)} lecture={lecture} />
          ))}
        </Etape>

        <Etape numero={3} titre="M'examiner" fait={examiner.some((q) => rempli(reponses[q.id]))}>
          {examiner.map((q) => (
            <Champ key={q.id} id={`q-${numero}-${q.id}`} label={q.texte} valeur={reponses[q.id]} onChange={(v) => ecrire(q.id, v)} lecture={lecture} />
          ))}
        </Etape>

        <Etape numero={4} titre="Mettre en pratique" fait={rempli(reponses.action)}>
          <Champ id={`q-${numero}-action`} label={typo(jour.action)} valeur={reponses.action}
            onChange={(v) => ecrire('action', v)} lecture={lecture} placeholder="Mon action concrète" />
        </Etape>

        <Etape numero={5} titre="Prier et écrire" fait={rempli(reponses.soir)}>
          <p className="etape-texte">{typo(jour.priere)}</p>
          <Champ id={`q-${numero}-soir`} label={typo(jour.soir)} valeur={reponses.soir} onChange={(v) => ecrire('soir', v)} lecture={lecture} />
        </Etape>
      </div>

      {!apercu && <div className="fiche-bas">
        {numero > 1
          ? <a href={`#/jour/${numero - 1}`} className="fleche" aria-label={`Jour ${numero - 1}`}>←</a>
          : <span className="fleche vide" aria-hidden="true" />}
        {lecture ? (
          <a href={`#/profil?inscription=1&retour=jour/${numero}`} className="bouton-principal">Créer mon espace pour écrire</a>
        ) : (
          <button type="button" className={termine ? 'bouton-principal termine' : 'bouton-principal'}
            aria-pressed={termine} onClick={terminer}>
            {termine ? 'Journée terminée ✓' : 'Terminer ma journée'}
          </button>
        )}
        {numero < 31
          ? <a href={`#/jour/${numero + 1}`} className="fleche" aria-label={`Jour ${numero + 1}`}>→</a>
          : <span className="fleche vide" aria-hidden="true" />}
      </div>}
      {termine && !apercu && !lecture && <p className="discret centre">Tu peux revenir modifier tes réponses quand tu veux. Touche le bouton pour rouvrir la journée.</p>}
    </article>
  );
}
