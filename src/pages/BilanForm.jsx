import { useState } from 'react';
import { BILANS, OBJECTIFS, questionsDuBilan } from '../data/bilans.js';
import { JOURS_PROGRAMME } from '../data/programme.js';
import { dateLongue } from '../lib/dates.js';
import { bilanCommence, ecrireBilan, useCarnet } from '../lib/carnet.js';
import { messageDuBilan } from '../data/encouragements.js';
import { feliciterUneFois } from '../lib/felicitation.js';
import EtatSauvegarde from '../components/EtatSauvegarde.jsx';
import { typo } from '../lib/typo.js';

function Question({ id, label, valeur, onChange, avant }) {
  return (
    <div className="champ-bloc question-bilan">
      <label htmlFor={id} className="champ-label fort">{typo(label)}</label>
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
        <EtatSauvegarde modifie={modifie} />
      </div>
      <h1 className="titre-fiche">{bilan.titre}</h1>

      {id === 'final' && (
        <section aria-labelledby="titre-objectifs">
          <h2 id="titre-objectifs" className="sous-titre">Relire mes trois objectifs</h2>
          <p className="discret">Ce que tu avais écrit avant de commencer.</p>
          <ol className="objectifs-relus">
            {OBJECTIFS.map((o) => (
              <li key={o.id}>
                {depart[o.id]?.trim() ? depart[o.id] : <em>pas écrit</em>}
                {depart[o.pas]?.trim() && <span className="discret"> · {depart[o.pas]}</span>}
              </li>
            ))}
          </ol>
          <h2 className="sous-titre">Et maintenant</h2>
        </section>
      )}

      {questionsDuBilan(id).map((q) => (
        <Question key={q.id} id={`b-${id}-${q.id}`} label={q.texte} valeur={reponses[q.id]} onChange={(v) => ecrire(q.id, v)} />
      ))}

      <a href="#/bilan" className="bouton-principal centre-contenu espace-haut"
        onClick={() => { if (bilanCommence(carnet, id)) feliciterUneFois(`bilan:${id}`, messageDuBilan(id)); }}>Enregistrer et revenir au bilan</a>
    </article>
  );
}
