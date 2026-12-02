import { BILANS, QUESTIONS_INITIAL } from '../data/bilans.js';
import { JOURS_PROGRAMME } from '../data/programme.js';
import { ajouterJours, dateISO, dateLongue, majuscule } from '../lib/dates.js';
import { bilanCommence, ecrireBilan, useCarnet } from '../lib/carnet.js';

/** Habits ticked from Monday to today. */
export function cochesDeLaSemaine(carnet, aujourdhui) {
  const decalage = (aujourdhui.getDay() + 6) % 7;
  let total = 0;
  for (let i = 0; i <= decalage; i += 1) {
    total += (carnet.coches[dateISO(ajouterJours(aujourdhui, -i))] || []).length;
  }
  return total;
}

export default function Bilan({ aujourdhui = new Date() }) {
  const carnet = useCarnet();
  const depart = carnet.bilans.initial || {};
  const premiereReponse = QUESTIONS_INITIAL.map((q) => depart[q.id]).find((v) => v && v.trim());
  const coches = cochesDeLaSemaine(carnet, aujourdhui);

  return (
    <>
      <h1 className="titre-page">Mon bilan</h1>
      <div className="tuiles">
        <p className="tuile"><b>{carnet.faits.length}/31</b><span>défis terminés</span></p>
        <p className="tuile"><b>{coches}</b><span>habitude{coches > 1 ? 's' : ''} cochée{coches > 1 ? 's' : ''} cette semaine</span></p>
      </div>

      <section className="carte-jour" aria-labelledby="titre-depart">
        <h2 id="titre-depart" className="carte-jour-date">Mon point de départ</h2>
        {premiereReponse ? (
          <>
            <p className="citation">«&nbsp;{premiereReponse.length > 140 ? `${premiereReponse.slice(0, 140).trimEnd()}…` : premiereReponse}&nbsp;»</p>
            <a href="#/bilan/initial" className="lien">Relire et compléter mes réponses</a>
          </>
        ) : (
          <>
            <p className="carte-jour-theme">Quelques questions pour savoir d'où tu pars. Tu les reliras le 31 décembre, côte à côte avec tes réponses de fin.</p>
            <a href="#/bilan/initial" className="bouton-principal">Faire mon bilan de départ <span aria-hidden="true">→</span></a>
          </>
        )}
      </section>

      <h2 className="sous-titre">Mes rendez-vous</h2>
      <ol className="frise">
        {BILANS.map((b) => {
          const fait = bilanCommence(carnet, b.id);
          const quand = majuscule(b.jour ? dateLongue(JOURS_PROGRAMME[b.jour - 1].date) : 'quand tu veux, idéalement au début');
          return (
            <li key={b.id} className={fait ? 'ok' : ''}>
              <a href={`#/bilan/${b.id}`}>
                <b>{b.titre}</b>
                <span>{fait ? `Commencé · ${quand}` : quand}</span>
              </a>
            </li>
          );
        })}
      </ol>

      <section className="carte espace-haut">
        <label htmlFor="reflexion" className="titre-carte bloc">Qu'est-ce que Dieu m'a appris ?</label>
        <textarea id="reflexion" className="champ-carnet" rows={3} placeholder="Mes réflexions personnelles"
          value={carnet.bilans.reflexion || ''} onChange={(e) => ecrireBilan('reflexion', null, e.target.value)} />
      </section>

      <p className="note centre">Ces chiffres mesurent ta participation, jamais ta valeur ni ta foi.</p>
    </>
  );
}
