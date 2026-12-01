import { useState } from 'react';
import { BILANS, QUESTIONS_INITIAL, questionsDuBilan } from '../data/bilans.js';
import { JOURS_PROGRAMME } from '../data/programme.js';
import { dateLongue } from '../lib/dates.js';
import { ecrireBilan, useCarnet } from '../lib/carnet.js';

function Question({ id, label, valeur, onChange, avant }) {
  return (
    <div className="champ-bloc question-bilan">
      <label htmlFor={id} className="champ-label fort">{label}</label>
      {avant !== undefined && (
        <p className="avant"><span>Le 1er décembre, j'écrivais :</span> {avant || <em>rien</em>}</p>
      )}
      <textarea id={id} className="champ-carnet" rows={2} placeholder="Écris librement, rien n'est obligatoire"
        value={valeur || ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** One review: the starting point, a Sunday review or the final one. */
export default function BilanForm({ id }) {
  const carnet = useCarnet();
  const [modifie, setModifie] = useState(false);
  const bilan = BILANS.find((b) => b.id === id);
  if (!bilan) {
    return (
      <section>
        <h1 className="titre-page">Bilan introuvable</h1>
        <a href="#/bilan" className="lien">Retour au bilan</a>
      </section>
    );
  }
  const reponses = carnet.bilans[id] || {};
  const depart = carnet.bilans.initial || {};
  const ecrire = (cle, valeur) => {
    ecrireBilan(id, cle, valeur);
    setModifie(true);
  };

  return (
    <article>
      <div className="fiche-haut">
        <a href="#/bilan" className="retour" aria-label="Retour au bilan">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </a>
        <span className="fiche-numero">{bilan.jour ? dateLongue(JOURS_PROGRAMME[bilan.jour - 1].date) : 'Avant de commencer'}</span>
        <span className={carnet.enregistre ? 'sauvegarde' : 'sauvegarde erreur'} role="status">
          {!carnet.enregistre ? 'Impossible d\'enregistrer sur ce téléphone' : modifie ? 'Enregistré ✓' : ''}
        </span>
      </div>
      <h1 className="titre-fiche">{bilan.titre}</h1>

      {id === 'final' && (
        <section aria-labelledby="titre-comparer">
          <h2 id="titre-comparer" className="sous-titre">Relire mon point de départ</h2>
          <p className="discret">Les mêmes questions qu'au début : compare tes réponses.</p>
          {QUESTIONS_INITIAL.map((q) => (
            <Question key={q.id} id={`b-re-${q.id}`} label={q.texte} avant={depart[q.id]}
              valeur={reponses[`re-${q.id}`]} onChange={(v) => ecrire(`re-${q.id}`, v)} />
          ))}
          <h2 className="sous-titre">Et maintenant</h2>
        </section>
      )}

      {questionsDuBilan(id).map((q) => (
        <Question key={q.id} id={`b-${id}-${q.id}`} label={q.texte} valeur={reponses[q.id]} onChange={(v) => ecrire(q.id, v)} />
      ))}

      <a href="#/bilan" className="bouton-principal centre-contenu espace-haut">Enregistrer et revenir au bilan</a>
    </article>
  );
}
