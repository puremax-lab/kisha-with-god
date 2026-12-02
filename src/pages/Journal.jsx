import { useState } from 'react';
import { useJours } from '../lib/contenu.js';
import { dateComplete, dateISO, depuisISO, majuscule } from '../lib/dates.js';
import { useCarnet } from '../lib/carnet.js';

// Suggested questions from the brief, never compulsory.
export const PISTES = [
  'Qu\'est-ce qui m\'empêche d\'avancer aujourd\'hui ?',
  'Qu\'est-ce que je porte sur mon cœur ?',
  'Qu\'est-ce que je demande à Dieu ?',
  'Qu\'est-ce que j\'ai envie de changer ?',
  'Qu\'est-ce que j\'aimerais laisser Dieu transformer en moi ?',
  'Qu\'ai-je compris ou vécu aujourd\'hui ?',
];

export const CATEGORIES = { priere: 'Prière', gratitude: 'Gratitude', reflexion: 'Réflexion' };
const FILTRES = [['tout', 'Tout'], ['priere', 'Prière'], ['gratitude', 'Gratitude'], ['reflexion', 'Réflexion'], ['fiches', 'Fiches du jour']];

/** Lowercase and without accents, for a forgiving search. */
const simplifier = (t) => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const extrait = (texte) => (texte.length > 110 ? `${texte.slice(0, 110).trimEnd()}…` : texte);

/** The day sheets that have answers, shown here without copying them. */
function fichesRemplies(carnet, jours) {
  return jours.filter((j) =>
    Object.values(carnet.reponses[j.numero] || {}).some((v) => typeof v === 'string' && v.trim() !== ''),
  ).map((j) => {
    const premier = Object.values(carnet.reponses[j.numero]).find((v) => typeof v === 'string' && v.trim() !== '');
    return { type: 'fiche', id: `fiche-${j.numero}`, date: dateISO(j.date), jour: j, apercu: premier };
  });
}

export default function Journal() {
  const carnet = useCarnet();
  const jours = useJours();
  const [filtre, setFiltre] = useState('tout');
  const [recherche, setRecherche] = useState('');

  const entrees = carnet.journal.map((e) => ({ type: 'entree', ...e }));
  let elements = filtre === 'fiches' ? fichesRemplies(carnet, jours)
    : filtre === 'tout' ? [...entrees, ...fichesRemplies(carnet, jours)]
    : entrees.filter((e) => e.categorie === filtre);

  const cherche = simplifier(recherche.trim());
  if (cherche) {
    elements = elements.filter((e) => {
      const date = simplifier(dateComplete(depuisISO(e.date)));
      const texte = e.type === 'fiche' ? `${e.jour.titre} ${e.apercu}` : `${e.titre} ${e.texte}`;
      return date.includes(cherche) || simplifier(texte).includes(cherche) || e.date.includes(cherche);
    });
  }
  elements.sort((a, b) => b.date.localeCompare(a.date));

  // Group by day, newest first.
  const groupes = [];
  for (const e of elements) {
    if (groupes.length === 0 || groupes.at(-1).date !== e.date) groupes.push({ date: e.date, elements: [] });
    groupes.at(-1).elements.push(e);
  }

  return (
    <>
      <h1 className="titre-page">Mon journal</h1>
      <p className="discret">Un espace rien qu'à toi. Personne d'autre ne le lit.</p>

      <a href="#/journal/nouveau" className="bouton-principal espace-haut">
        Écrire une nouvelle page <span aria-hidden="true">+</span>
      </a>

      <h2 className="sous-titre">Besoin d'une piste ? <span className="discret">(facultatif)</span></h2>
      <ul className="pistes">
        {PISTES.map((p, i) => (
          <li key={p}><a href={`#/journal/nouveau?piste=${i}`} className="piste">{p}</a></li>
        ))}
      </ul>

      <label htmlFor="recherche-journal" className="visuellement-cache">Rechercher dans mon journal</label>
      <input id="recherche-journal" type="search" className="champ-cadre" placeholder="Rechercher par titre, mot ou date"
        value={recherche} onChange={(e) => setRecherche(e.target.value)} />
      <div className="semaines" role="group" aria-label="Filtrer">
        {FILTRES.map(([cle, libelle]) => (
          <button key={cle} type="button" className={filtre === cle ? 'puce actif' : 'puce'} aria-pressed={filtre === cle}
            onClick={() => setFiltre(cle)}>{libelle}</button>
        ))}
      </div>

      {groupes.length === 0 && (
        <p className="vide">{cherche || filtre !== 'tout' ? 'Rien ne correspond.' : 'Ton journal est encore vide. Écris ta première page quand tu veux.'}</p>
      )}
      {groupes.map((j) => (
        <section key={j.date} aria-label={majuscule(dateComplete(depuisISO(j.date)))}>
          <h2 className="journal-date">{majuscule(dateComplete(depuisISO(j.date)))}</h2>
          {j.elements.map((e) => (e.type === 'fiche' ? (
            <a key={e.id} href={`#/jour/${e.jour.numero}`} className="page-journal">
              <b>Jour {e.jour.numero} · {e.jour.titre}</b>
              <i>{extrait(e.apercu)}</i>
              <span className="etiquette">Fiche du jour</span>
            </a>
          ) : (
            <a key={e.id} href={`#/journal/${e.id}`} className="page-journal">
              <b>{e.titre || 'Sans titre'}</b>
              <i>{extrait(e.texte)}</i>
              {e.categorie && <span className="etiquette">{CATEGORIES[e.categorie]}</span>}
            </a>
          )))}
        </section>
      ))}
    </>
  );
}
