import { useState } from 'react';
import { CATEGORIES, PISTES } from './Journal.jsx';
import { dateISO } from '../lib/dates.js';
import { enregistrerEntree, nouvelId, supprimerEntree, useCarnet } from '../lib/carnet.js';
import EtatSauvegarde from '../components/EtatSauvegarde.jsx';
import { messageDuJournal } from '../data/encouragements.js';
import { feliciter } from '../lib/felicitation.js';

/** Write a new journal page, or edit one (id given). Saved as it is typed. */
export default function EntreeJournal({ id, piste, aujourdhui = new Date() }) {
  const carnet = useCarnet();
  const existante = id ? carnet.journal.find((e) => e.id === id) : null;
  const question = piste != null ? PISTES[piste] : null;
  const [entree, setEntree] = useState(() => existante || {
    id: nouvelId(), date: dateISO(aujourdhui), titre: question || '', texte: '', categorie: '',
  });
  const [modifie, setModifie] = useState(false);
  const [nouvelle] = useState(!existante);

  if (id && !existante && !modifie) {
    return (
      <section>
        <h1 className="titre-page">Page introuvable</h1>
        <p className="discret">Cette page n'existe plus, ou elle a été écrite sur un autre appareil.</p>
        <a href="#/journal" className="lien">Retour au journal</a>
      </section>
    );
  }

  const changer = (cle, valeur) => {
    const suivante = { ...entree, [cle]: valeur };
    setEntree(suivante);
    setModifie(true);
    // A new page is kept only once something has been written.
    if (existante || suivante.titre.trim() || suivante.texte.trim()) enregistrerEntree(suivante);
  };

  // A new page that holds something: a word of encouragement.
  const finir = () => {
    if (nouvelle && (entree.titre.trim() || entree.texte.trim())) feliciter(messageDuJournal(carnet.journal.length));
  };

  const supprimer = () => {
    if (window.confirm('Supprimer définitivement cette page de ton journal ?')) {
      supprimerEntree(entree.id);
      window.location.hash = '#/journal';
    }
  };

  return (
    <article>
      <div className="fiche-haut">
        <a href="#/journal" className="retour" aria-label="Retour au journal">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </a>
        <span className="fiche-numero">{existante ? 'Ma page' : 'Nouvelle page'}</span>
        <EtatSauvegarde modifie={modifie} />
      </div>

      <div className="formulaire">
        <div className="ligne-champs">
          <div>
            <label htmlFor="j-date" className="champ-label">Date</label>
            <input id="j-date" type="date" className="champ-cadre" value={entree.date} onChange={(e) => changer('date', e.target.value)} />
          </div>
          <div>
            <label htmlFor="j-categorie" className="champ-label">Type (facultatif)</label>
            <select id="j-categorie" className="champ-cadre" value={entree.categorie} onChange={(e) => changer('categorie', e.target.value)}>
              <option value="">Aucun</option>
              {Object.entries(CATEGORIES).map(([cle, libelle]) => <option key={cle} value={cle}>{libelle}</option>)}
            </select>
          </div>
        </div>
        <label htmlFor="j-titre" className="champ-label">Titre (facultatif)</label>
        <textarea id="j-titre" className="champ-titre" rows={1} value={entree.titre}
          onChange={(e) => changer('titre', e.target.value.replace(/\n/g, ' '))} />
        <label htmlFor="j-texte" className="champ-label">{question ? 'Ma réponse' : 'Ce que je porte sur mon cœur'}</label>
        <textarea id="j-texte" className="champ-carnet champ-long" rows={8} value={entree.texte}
          placeholder="Écris librement, rien n'est obligatoire" onChange={(e) => changer('texte', e.target.value)} />
      </div>

      <div className="actions">
        <a href="#/journal" className="bouton-principal centre-contenu" onClick={finir}>Enregistrer et revenir au journal</a>
        {existante && <button type="button" className="lien lien-danger" onClick={supprimer}>Supprimer cette page</button>}
      </div>
    </article>
  );
}
