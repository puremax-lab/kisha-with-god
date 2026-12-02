import { useState } from 'react';
import { exporterCarnet, useCarnet } from '../lib/carnet.js';
import { useAdmin } from '../lib/admin.js';
import {
  changerMotDePasse, creerCompte, demanderNouveauMotDePasse, seConnecter, seDeconnecter,
  supprimerCompte, synchroniser, useCompte,
} from '../lib/sync.js';

const STATUTS = {
  local: 'Pas encore envoyé',
  synchro: 'Enregistrement en cours…',
  ok: 'Tout est enregistré en ligne',
  'hors-ligne': 'Hors ligne : tes réponses sont gardées sur ce téléphone et partiront au retour du réseau',
  erreur: 'L\'envoi n\'a pas marché : tes réponses restent sur ce téléphone, réessaie un peu plus tard',
};

/** Supabase error messages, in plain French. */
function traduire(erreur) {
  const m = (erreur && erreur.message) || '';
  if (/invalid login credentials/i.test(m)) return 'E-mail ou mot de passe incorrect.';
  if (/email not confirmed/i.test(m)) return 'Confirme d\'abord ton adresse avec le lien reçu par e-mail.';
  if (/already registered|already exists/i.test(m)) return 'Un espace existe déjà avec cette adresse : connecte-toi.';
  if (/password should be at least|weak password/i.test(m)) return 'Choisis un mot de passe plus long (8 caractères minimum).';
  if (/rate limit|too many/i.test(m)) return 'Trop d\'essais d\'un coup : attends quelques minutes.';
  if (/fetch|network/i.test(m)) return 'Pas de connexion internet pour le moment.';
  return 'Une erreur est survenue. Réessaie dans un instant.';
}

function telecharger(carnet) {
  const blob = new Blob([JSON.stringify(exporterCarnet(carnet), null, 2)], { type: 'application/json' });
  const lien = document.createElement('a');
  lien.href = URL.createObjectURL(blob);
  lien.download = 'mon-carnet-kisha-with-god.json';
  lien.click();
  URL.revokeObjectURL(lien.href);
}

function NouveauMotDePasse() {
  const [mdp, setMdp] = useState('');
  const [message, setMessage] = useState(null);
  const valider = async (e) => {
    e.preventDefault();
    try {
      await changerMotDePasse(mdp);
      setMessage({ ok: true, texte: 'Ton mot de passe a été changé.' });
    } catch (err) {
      setMessage({ ok: false, texte: traduire(err) });
    }
  };
  return (
    <form className="carte espace-haut" onSubmit={valider}>
      <h2 className="titre-carte">Choisis un nouveau mot de passe</h2>
      <label htmlFor="nouveau-mdp" className="champ-label">Nouveau mot de passe (8 caractères minimum)</label>
      <input id="nouveau-mdp" type="password" className="champ-cadre" autoComplete="new-password" minLength={8} required
        value={mdp} onChange={(e) => setMdp(e.target.value)} />
      <button type="submit" className="bouton-principal centre-contenu espace-haut">Changer mon mot de passe</button>
      {message && <p className={message.ok ? 'message' : 'message erreur'} role="alert">{message.texte}</p>}
    </form>
  );
}

function Connexion() {
  const [mode, setMode] = useState('connexion'); // 'connexion' | 'inscription' | 'oubli'
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [accord, setAccord] = useState(false);
  const [message, setMessage] = useState(null);
  const [attente, setAttente] = useState(false);

  const envoyer = async (e) => {
    e.preventDefault();
    setMessage(null);
    setAttente(true);
    try {
      if (mode === 'connexion') {
        await seConnecter(email, mdp);
        window.location.hash = '#/'; // home shows today's day
      }
      if (mode === 'inscription') {
        const aConfirmer = await creerCompte(email, mdp);
        if (aConfirmer) setMessage({ ok: true, texte: 'Presque fini : ouvre le lien reçu par e-mail pour activer ton espace.' });
        else window.location.hash = '#/';
      }
      if (mode === 'oubli') {
        await demanderNouveauMotDePasse(email);
        setMessage({ ok: true, texte: 'Si un espace existe avec cette adresse, tu vas recevoir un lien pour choisir un nouveau mot de passe.' });
      }
    } catch (err) {
      setMessage({ ok: false, texte: traduire(err) });
    } finally {
      setAttente(false);
    }
  };

  const onglet = (cle, libelle) => (
    <button type="button" aria-pressed={mode === cle} onClick={() => { setMode(cle); setMessage(null); }}>{libelle}</button>
  );

  return (
    <>
      <p className="discret">
        Crée ton espace pour retrouver tes réponses sur tous tes appareils. Sans compte, tout reste sur ce téléphone.
      </p>
      <div className="bascule espace-haut" role="group" aria-label="Choisir">
        {onglet('connexion', 'Me connecter')}
        {onglet('inscription', 'Créer mon espace')}
      </div>
      <form className="carte espace-haut" onSubmit={envoyer}>
        <h2 className="titre-carte">
          {mode === 'connexion' ? 'Me connecter' : mode === 'inscription' ? 'Créer mon espace' : 'Mot de passe oublié'}
        </h2>
        <label htmlFor="email" className="champ-label">Adresse e-mail</label>
        <input id="email" type="email" className="champ-cadre" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        {mode !== 'oubli' && (
          <>
            <label htmlFor="mdp" className="champ-label espace-haut">
              Mot de passe{mode === 'inscription' ? ' (8 caractères minimum)' : ''}
            </label>
            <input id="mdp" type="password" className="champ-cadre" required minLength={mode === 'inscription' ? 8 : undefined}
              autoComplete={mode === 'inscription' ? 'new-password' : 'current-password'}
              value={mdp} onChange={(e) => setMdp(e.target.value)} />
          </>
        )}
        {mode === 'inscription' && (
          <>
            <label className="accord espace-haut">
              <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} required />
              <span>
                J'accepte que mes réponses et mon journal, qui peuvent révéler mes convictions religieuses, soient
                conservés pour que je les retrouve. Personne d'autre ne peut les lire, et je peux tout supprimer quand je veux.
                {' '}<a href="#/confidentialite">Politique de confidentialité</a>
              </span>
            </label>
            <p className="discret espace-haut">Tes réponses déjà écrites sur ce téléphone seront ajoutées à ton espace.</p>
          </>
        )}
        <button type="submit" className="bouton-principal centre-contenu espace-haut"
          disabled={attente || (mode === 'inscription' && !accord)}>
          {attente ? 'Un instant…' : mode === 'connexion' ? 'Me connecter' : mode === 'inscription' ? 'Créer mon espace' : 'Recevoir le lien'}
        </button>
        {message && <p className={message.ok ? 'message' : 'message erreur'} role={message.ok ? 'status' : 'alert'}>{message.texte}</p>}
        {mode === 'connexion' && (
          <button type="button" className="lien espace-haut" onClick={() => { setMode('oubli'); setMessage(null); }}>
            Mot de passe oublié ?
          </button>
        )}
        {mode === 'oubli' && (
          <button type="button" className="lien espace-haut" onClick={() => setMode('connexion')}>Retour à la connexion</button>
        )}
      </form>
    </>
  );
}

function MonEspace({ compte }) {
  const carnet = useCarnet();
  const admin = useAdmin();
  const [erreur, setErreur] = useState(null);
  const [nonEnvoye, setNonEnvoye] = useState(false);

  const deconnecter = async (forcer = false) => {
    setErreur(null);
    try {
      await seDeconnecter({ forcer });
    } catch (err) {
      if (err.code === 'non-envoye') setNonEnvoye(true);
      else setErreur(traduire(err));
    }
  };

  const supprimer = async () => {
    if (!window.confirm('Supprimer définitivement ton espace et tout ce que tu as écrit ? Cette action est irréversible. Pense à exporter tes données avant si tu veux les garder.')) return;
    try {
      await supprimerCompte();
      window.location.hash = '#/';
    } catch (err) {
      setErreur(traduire(err));
    }
  };

  return (
    <>
      {admin === 'ok' && (
        <a href="#/admin" className="carte invitation espace-bas">
          <b>Espace admin</b>
          <span className="discret">Écrire et publier les 31 jours du programme.</span>
        </a>
      )}
      <section className="carte">
        <h2 className="titre-carte">Mon espace</h2>
        <p className="discret">Connecté·e avec <b>{compte.session.user.email}</b></p>
        <p className="statut-synchro" role="status">{STATUTS[compte.statut]}</p>
        {compte.statut === 'erreur' && compte.detail && (
          <p className="discret">Détail technique : {compte.detail}</p>
        )}
        <button type="button" className="bouton-principal centre-contenu espace-haut"
          disabled={compte.statut === 'synchro'} onClick={() => synchroniser()}>
          Enregistrer maintenant
        </button>
      </section>

      <section className="carte espace-haut">
        <h2 className="titre-carte">Mes données</h2>
        <p className="discret">Télécharge tout ce que tu as écrit, dans un fichier à garder.</p>
        <button type="button" className="lien espace-haut" onClick={() => telecharger(carnet)}>Exporter mes données</button>
      </section>

      <div className="actions">
        <button type="button" className="lien" onClick={() => deconnecter()}>Me déconnecter</button>
        {nonEnvoye && (
          <div className="message erreur" role="alert">
            <p>Tes dernières réponses n'ont pas pu être envoyées : vérifie ta connexion internet, puis réessaie. Si tu te déconnectes quand même, elles seront perdues.</p>
            <button type="button" className="lien lien-danger" onClick={() => deconnecter(true)}>Me déconnecter quand même</button>
          </div>
        )}
        <button type="button" className="lien lien-danger" onClick={supprimer}>Supprimer mon espace et mes données</button>
        {erreur && <p className="message erreur" role="alert">{erreur}</p>}
      </div>
      <p className="discret centre espace-haut">À la déconnexion, tes réponses quittent ce téléphone : elles restent dans ton espace.</p>
    </>
  );
}

export default function Profil() {
  const compte = useCompte();
  const carnet = useCarnet();

  return (
    <>
      <h1 className="titre-page">Mon profil</h1>
      {!compte.disponible && (
        <>
          <p className="discret">Les comptes ne sont pas encore activés : tes réponses restent sur ce téléphone.</p>
          <button type="button" className="lien espace-haut" onClick={() => telecharger(carnet)}>Exporter mes données</button>
        </>
      )}
      {compte.disponible && compte.recuperation && <NouveauMotDePasse />}
      {compte.disponible && !compte.recuperation && (compte.session ? <MonEspace compte={compte} /> : <Connexion />)}
    </>
  );
}
