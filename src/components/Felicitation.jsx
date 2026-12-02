import { useEffect, useRef } from 'react';
import { PROGRAMME } from '../data/programme.js';
import { fermerFelicitation, useFelicitation } from '../lib/felicitation.js';
import { typo } from '../lib/typo.js';

/** The encouragement pop-up: a check mark, a short message, a verse. */
export default function Felicitation() {
  const message = useFelicitation();
  const bouton = useRef(null);

  useEffect(() => {
    if (!message) return undefined;
    bouton.current?.focus();
    const touche = (e) => { if (e.key === 'Escape') fermerFelicitation(); };
    document.addEventListener('keydown', touche);
    document.body.classList.add('sans-defilement');
    return () => {
      document.removeEventListener('keydown', touche);
      document.body.classList.remove('sans-defilement');
    };
  }, [message]);

  if (!message) return null;
  const { surtitre, titre, texte, reference, progression, bouton: libelle, lien, secondaire } = message;

  return (
    <div className="voile" onClick={(e) => { if (e.target === e.currentTarget) fermerFelicitation(); }}>
      <section className="fenetre felicitation" role="dialog" aria-modal="true" aria-labelledby="titre-felicitation">
        <span className="felicitation-coche" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <p className="felicitation-surtitre">{surtitre}</p>
        <h2 id="titre-felicitation" className="felicitation-titre">{typo(titre)}</h2>
        <p className="felicitation-texte">{typo(texte)}</p>
        {reference && <p className="felicitation-reference">{reference}</p>}
        {progression != null && (
          <div className="felicitation-progression">
            <div className="felicitation-barre" aria-hidden="true">
              <span style={{ width: `${(progression / 31) * 100}%` }} />
            </div>
            <p>{progression} jour{progression > 1 ? 's' : ''} sur 31</p>
          </div>
        )}
        {lien ? (
          <a ref={bouton} href={lien} className="bouton-principal centre-contenu" onClick={fermerFelicitation}>{libelle}</a>
        ) : (
          <button ref={bouton} type="button" className="bouton-principal centre-contenu" onClick={fermerFelicitation}>{libelle}</button>
        )}
        {secondaire && <button type="button" className="lien-discret" onClick={fermerFelicitation}>{secondaire}</button>}
        <p className="felicitation-signature">{PROGRAMME.nom} · First. Last. Always.</p>
      </section>
    </div>
  );
}
