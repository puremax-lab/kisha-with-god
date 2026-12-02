import { useEffect, useState } from 'react';
import { JOURS_PROGRAMME } from '../data/programme.js';
import { chargerJoursAdmin } from '../lib/contenu.js';
import { useAdmin } from '../lib/admin.js';
import logo from '../assets/logo.webp';

const ABREGES = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

/** Shown instead of an admin page to anyone who is not an admin. */
export function AccesAdmin({ etat, children }) {
  if (etat === 'ok') return children;
  if (etat === 'chargement') return <p className="vide">Un instant…</p>;
  return (
    <section>
      <h1 className="titre-page">Espace admin</h1>
      <p className="discret">
        {etat === 'non-connecte'
          ? 'Connecte-toi avec ton compte admin pour écrire le programme.'
          : 'Cet espace est réservé à l\'administratrice du programme.'}
      </p>
      {etat === 'non-connecte' && <a href="#/profil" className="lien">Me connecter</a>}
    </section>
  );
}

export function statutAdmin(ligne) {
  if (!ligne) return 'a-ecrire';
  return ligne.publie ? 'publie' : 'brouillon';
}
const LIBELLES = { publie: 'Publié', brouillon: 'Brouillon', 'a-ecrire': 'À écrire' };

export default function Admin() {
  const etat = useAdmin();
  const [lignes, setLignes] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    if (etat !== 'ok') return;
    chargerJoursAdmin().then(setLignes).catch(() => setErreur('Impossible de charger les jours. Vérifie ta connexion.'));
  }, [etat]);

  const compter = (statut) => JOURS_PROGRAMME.filter((j) => statutAdmin(lignes?.[j.numero]) === statut).length;

  return (
    <AccesAdmin etat={etat}>
      <div className="admin-haut">
        <span className="marque">
          <img src={logo} alt="" className="marque-logo" width="40" height="40" />
          <span className="marque-nom">Espace admin</span>
        </span>
        <a href="#/" className="lien">Voir le site</a>
      </div>
      <h1 className="titre-page">31 days of transformation</h1>
      <p className="discret">Programme de décembre 2026 · tu écris, tu publies. Un jour pas encore publié garde le contenu de départ sur le site.</p>

      {erreur && <p className="message erreur" role="alert">{erreur}</p>}
      {lignes && (
        <>
          <div className="tuiles tuiles-3">
            <p className="tuile"><b>{compter('publie')}</b><span>publiés</span></p>
            <p className="tuile"><b>{compter('brouillon')}</b><span>brouillons</span></p>
            <p className="tuile"><b>{compter('a-ecrire')}</b><span>à écrire</span></p>
          </div>
          <ul className="liste-admin">
            {JOURS_PROGRAMME.map((j) => {
              const ligne = lignes[j.numero];
              const statut = statutAdmin(ligne);
              return (
                <li key={j.numero}>
                  <a href={`#/admin/jour/${j.numero}`} className="jour-admin">
                    <span className="jour-admin-num">{j.numero}</span>
                    <span className="jour-texte">
                      <span className={ligne ? 'jour-titre' : 'jour-titre attenue'}>{ligne ? ligne.titre : `Départ : ${j.titre}`}</span>
                      <span className="jour-passage">{ABREGES[j.date.getDay()]} {j.numero} déc. · {ligne ? ligne.pilier : j.pilier.name}</span>
                    </span>
                    <span className={`etat-admin ${statut}`}>{LIBELLES[statut]}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!lignes && !erreur && <p className="vide">Chargement des jours…</p>}
      <p className="discret centre espace-haut">Les réponses et les journaux des participants restent privés : ils n'apparaissent jamais ici.</p>
    </AccesAdmin>
  );
}
