import { useState } from 'react';
import { SEMAINES } from '../data/programme.js';
import { useJours } from '../lib/contenu.js';
import { jourDuProgramme } from '../lib/dates.js';
import { statutJour, useCarnet } from '../lib/carnet.js';
import { useAcces } from '../lib/acces.js';

const ABREGES = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const STATUTS = { fait: 'Fait', 'en-cours': 'En cours', 'a-faire': 'À faire' };

function Statut({ statut }) {
  if (statut === 'fait') {
    return (
      <span className="statut statut-fait">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="currentColor" />
          <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        Fait
      </span>
    );
  }
  return <span className={`statut statut-${statut}`}>{STATUTS[statut]}</span>;
}

export default function Programme({ aujourdhui = new Date() }) {
  const carnet = useCarnet();
  const avecEspace = useAcces() === 'ecrire'; // a visitor has no progress to show
  const numeroAujourdhui = jourDuProgramme(aujourdhui);
  const [semaine, setSemaine] = useState(() =>
    SEMAINES.findIndex((s) => numeroAujourdhui >= s.debut && numeroAujourdhui <= s.fin));
  const { debut, fin } = SEMAINES[semaine];
  const jours = useJours().filter((j) => j.numero >= debut && j.numero <= fin);

  return (
    <>
      <h1 className="titre-page">Mon programme</h1>
      <p className="discret">Tous les jours restent ouverts : commence ou rattrape quand tu veux.</p>

      <div className="semaines" role="group" aria-label="Choisir la semaine">
        {SEMAINES.map((s, i) => (
          <button key={s.debut} type="button" className={i === semaine ? 'puce actif' : 'puce'}
            aria-pressed={i === semaine} onClick={() => setSemaine(i)}>
            {s.debut} – {s.fin}{i === 0 ? ' déc.' : ''}
          </button>
        ))}
      </div>

      <ul className="agenda">
        {jours.map((j) => {
          const statut = statutJour(carnet, j.numero);
          const estAujourdhui = j.numero === numeroAujourdhui;
          return (
            <li key={j.numero}>
              <a href={`#/jour/${j.numero}`} className={estAujourdhui ? 'jour aujourdhui' : 'jour'}
                aria-current={estAujourdhui ? 'date' : undefined}>
                <span className="jour-date"><b>{j.numero}</b><span>{ABREGES[j.date.getDay()]}</span></span>
                <span className="jour-texte">
                  <span className="jour-pilier">{j.pilier.name}{estAujourdhui ? ' · aujourd\'hui' : ''}</span>
                  <span className="jour-titre">{j.titre}</span>
                  <span className="jour-passage">
                    {j.passage}
                    {j.bilan === 'semaine' && ' · + bilan de la semaine'}
                    {j.bilan === 'final' && ' · + bilan final'}
                  </span>
                </span>
                {avecEspace && <Statut statut={statut} />}
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
