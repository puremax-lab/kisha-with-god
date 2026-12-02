import { useState } from 'react';
import { PROGRAMME } from '../data/programme.js';
import { ajouterJours, dateISO, dateLongue, depuisISO } from '../lib/dates.js';
import { ajouterHabitude, basculerCoche, ecrireMot, modifierHabitude, useCarnet } from '../lib/carnet.js';
import { HABITUDES_DU_JOUR } from '../data/encouragements.js';
import { feliciterUneFois } from '../lib/felicitation.js';

const INITIALES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Monday of the week that contains `date`. */
function lundi(date) {
  const decalage = (date.getDay() + 6) % 7;
  return ajouterJours(new Date(date.getFullYear(), date.getMonth(), date.getDate()), -decalage);
}

/**
 * Days practised out of the days that have passed in December since the
 * habit was switched on. A missed day never resets anything.
 */
function statsDuMois(carnet, habitude, aujourdhui) {
  const debutMois = new Date(PROGRAMME.year, PROGRAMME.month, 1);
  const finMois = new Date(PROGRAMME.year, PROGRAMME.month, 31);
  const debut = new Date(Math.max(debutMois, depuisISO(habitude.depuis)));
  const fin = new Date(Math.min(finMois, new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate())));
  let ecoules = 0;
  let pratiques = 0;
  for (let d = debut; d <= fin; d = ajouterJours(d, 1)) {
    ecoules += 1;
    if ((carnet.coches[dateISO(d)] || []).includes(habitude.id)) pratiques += 1;
  }
  return { ecoules, pratiques };
}

function Gerer({ carnet, aujourdhui, fermer }) {
  const [nouvelle, setNouvelle] = useState('');
  const ajouter = (e) => {
    e.preventDefault();
    if (!nouvelle.trim()) return;
    ajouterHabitude(nouvelle, dateISO(aujourdhui));
    setNouvelle('');
  };
  return (
    <section className="carte" aria-labelledby="titre-gerer">
      <h2 id="titre-gerer" className="carte-titre">Mes habitudes</h2>
      <p className="discret">Renomme-les, mets-les en pause ou ajoute les tiennes. Toutes sont facultatives.</p>
      <ul className="liste-gerer">
        {carnet.habitudes.map((h) => (
          <li key={h.id}>
            <label htmlFor={`nom-${h.id}`} className="visuellement-cache">Nom de l'habitude</label>
            <input id={`nom-${h.id}`} type="text" className="champ-cadre" value={h.nom}
              onChange={(e) => modifierHabitude(h.id, { nom: e.target.value })} />
            <button type="button" className="puce" aria-pressed={h.actif}
              onClick={() => modifierHabitude(h.id, { actif: !h.actif })}>
              {h.actif ? 'Active' : 'En pause'}
            </button>
          </li>
        ))}
      </ul>
      <form className="ajout" onSubmit={ajouter}>
        <label htmlFor="nouvelle-habitude" className="visuellement-cache">Nouvelle habitude</label>
        <input id="nouvelle-habitude" type="text" className="champ-cadre" placeholder="Une habitude à moi"
          value={nouvelle} onChange={(e) => setNouvelle(e.target.value)} />
        <button type="submit" className="puce actif">Ajouter</button>
      </form>
      <button type="button" className="lien" onClick={fermer}>Terminé</button>
    </section>
  );
}

export default function Habitudes({ aujourdhui = new Date() }) {
  const carnet = useCarnet();
  const [gerer, setGerer] = useState(false);
  const [vue, setVue] = useState('semaine');
  const iso = dateISO(aujourdhui);
  const cochees = carnet.coches[iso] || [];
  const actives = carnet.habitudes.filter((h) => h.actif && h.nom.trim());
  const mot = carnet.mots[iso] || {};
  // Every active habit ticked for today: a word of encouragement, once a day.
  const cocher = (id) => {
    basculerCoche(iso, id);
    const toutes = !cochees.includes(id) && actives.every((h) => h.id === id || cochees.includes(h.id));
    if (toutes) feliciterUneFois(`habitudes:${iso}`, HABITUDES_DU_JOUR);
  };
  const semaine = Array.from({ length: 7 }, (_, i) => ajouterJours(lundi(aujourdhui), i));

  return (
    <>
      <h1 className="titre-page">Mes habitudes</h1>
      <p className="discret premiere-majuscule">{dateLongue(aujourdhui)} · coche ce que tu as vécu aujourd'hui</p>

      {actives.length === 0 && <p className="vide">Aucune habitude active pour l'instant.</p>}
      <ul className="habitudes">
        {actives.map((h) => {
          const fait = cochees.includes(h.id);
          return (
            <li key={h.id}>
              <label className={fait ? 'habitude ok' : 'habitude'}>
                <input type="checkbox" checked={fait} onChange={() => cocher(h.id)} />
                {h.nom}
              </label>
            </li>
          );
        })}
      </ul>

      {gerer
        ? <Gerer carnet={carnet} aujourdhui={aujourdhui} fermer={() => setGerer(false)} />
        : <button type="button" className="lien" onClick={() => setGerer(true)}>+ Ajouter ou modifier mes habitudes</button>}

      <section className="carte espace-haut" aria-labelledby="titre-suivi">
        <div className="entete-carte">
          <h2 id="titre-suivi" className="titre-carte">{vue === 'semaine' ? 'Cette semaine' : 'Décembre'}</h2>
          <div className="bascule" role="group" aria-label="Période">
            <button type="button" aria-pressed={vue === 'semaine'} onClick={() => setVue('semaine')}>Semaine</button>
            <button type="button" aria-pressed={vue === 'mois'} onClick={() => setVue('mois')}>Mois</button>
          </div>
        </div>

        {vue === 'semaine' ? (
          <table className="semaine">
            <caption className="visuellement-cache">Habitudes cochées cette semaine</caption>
            <thead>
              <tr><th scope="col"><span className="visuellement-cache">Habitude</span></th>
                {semaine.map((d, i) => <th key={i} scope="col" title={dateLongue(d)}>{INITIALES[i]}</th>)}</tr>
            </thead>
            <tbody>
              {actives.map((h) => (
                <tr key={h.id}>
                  <th scope="row">{h.nom}</th>
                  {semaine.map((d) => {
                    const fait = (carnet.coches[dateISO(d)] || []).includes(h.id);
                    return (
                      <td key={dateISO(d)}>
                        <span className={fait ? 'pastille ok' : 'pastille'} role="img"
                          aria-label={`${dateLongue(d)} : ${fait ? 'fait' : 'pas coché'}`} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div>
            {actives.map((h) => {
              const { ecoules, pratiques } = statsDuMois(carnet, h, aujourdhui);
              return (
                <div key={h.id} className="stat-habitude">
                  <p><span>{h.nom}</span><span className="discret">{ecoules === 0 ? 'pas encore commencé' : `${pratiques} jour${pratiques > 1 ? 's' : ''} sur ${ecoules}`}</span></p>
                  <div className="barre-fond" aria-hidden="true"><span style={{ width: `${ecoules ? (pratiques / ecoules) * 100 : 0}%` }} /></div>
                </div>
              );
            })}
            <p className="discret espace-haut">Sur les jours écoulés depuis que l'habitude est active.</p>
          </div>
        )}
        <p className="note">Un jour manqué ne remet rien à zéro.</p>
      </section>

      <section className="carte carte-sable espace-haut" aria-labelledby="titre-mot">
        <h2 id="titre-mot" className="titre-carte">Mot biblique du jour <span className="discret">(facultatif)</span></h2>
        {[
          ['mot', 'Le mot'],
          ['definition', 'Sa définition'],
          ['passage', 'Un passage où il apparaît'],
          ['pourMoi', 'Ce qu\'il signifie pour moi'],
        ].map(([cle, libelle]) => (
          <div key={cle} className="champ-bloc">
            <label htmlFor={`mot-${cle}`} className="champ-label">{libelle}</label>
            <input id={`mot-${cle}`} type="text" className="champ-cadre" value={mot[cle] || ''}
              onChange={(e) => ecrireMot(iso, cle, e.target.value)} />
          </div>
        ))}
      </section>
    </>
  );
}
