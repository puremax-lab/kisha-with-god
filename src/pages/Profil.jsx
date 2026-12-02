import { useCallback, useEffect, useRef, useState } from 'react';
import { exporterCarnet, useCarnet } from '../lib/carnet.js';
import { useAdmin } from '../lib/admin.js';
import { retourSur } from '../lib/acces.js';
import { BIENVENUE } from '../data/encouragements.js';
import { feliciter } from '../lib/felicitation.js';
import {
  changerMotDePasse, creerCompte, demanderNouveauMotDePasse, effacerAvis, renvoyerEmail, seConnecter,
  seDeconnecter, supprimerCompte, synchroniser, useCompte, verifierCode,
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
  if (/email not confirmed/i.test(m)) return 'Ton espace n\'est pas encore activé : ouvre l\'e-mail reçu, ou demande-en un nouveau ci-dessous.';
  if (/already registered|already exists/i.test(m)) return 'Un espace existe déjà avec cette adresse : connecte-toi.';
  if (/password should be at least|weak password/i.test(m)) return 'Choisis un mot de passe plus long (8 caractères minimum).';
  if (/expired or is invalid|otp/i.test(m)) return 'Ce code n\'est pas valable : vérifie-le, ou demande un nouvel e-mail.';
  if (/security purposes|after \d+ seconds/i.test(m)) return 'Attends une minute avant de redemander un e-mail.';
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

// Kept for this tab, so the screen is still there after a look at the mail app.
const CLE_BOITE = 'kwg-boite-mail';
function lireBoite() {
  try { return JSON.parse(sessionStorage.getItem(CLE_BOITE)); } catch { return null; }
}
function garderBoite(boite) {
  try {
    if (boite) sessionStorage.setItem(CLE_BOITE, JSON.stringify(boite));
    else sessionStorage.removeItem(CLE_BOITE);
  } catch { /* private browsing: the screen just won't survive a reload */ }
}

function ChampMotDePasse({ id, libelle, nouveau, value, onChange }) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <div className="ligne-label espace-haut">
        <label htmlFor={id} className="champ-label">{libelle}</label>
        <button type="button" className="lien-discret" aria-controls={id} aria-pressed={visible}
          onClick={() => setVisible(!visible)}>
          {visible ? 'Masquer' : 'Afficher'}
        </button>
      </div>
      <input id={id} type={visible ? 'text' : 'password'} className="champ-cadre" required
        minLength={nouveau ? 8 : undefined} autoComplete={nouveau ? 'new-password' : 'current-password'}
        value={value} onChange={(e) => onChange(e.target.value)} />
    </>
  );
}

function NouveauMotDePasse() {
  const [mdp, setMdp] = useState('');
  const [message, setMessage] = useState(null);
  const valider = async (e) => {
    e.preventDefault();
    try {
      await changerMotDePasse(mdp);
      window.location.hash = '#/';
    } catch (err) {
      setMessage(traduire(err));
    }
  };
  return (
    <form className="carte espace-haut" onSubmit={valider}>
      <h2 className="titre-carte">Choisis un nouveau mot de passe</h2>
      <ChampMotDePasse id="nouveau-mdp" libelle="Nouveau mot de passe (8 caractères minimum)" nouveau
        value={mdp} onChange={setMdp} />
      <button type="submit" className="bouton-principal centre-contenu espace-haut">Changer mon mot de passe</button>
      {message && <p className="message erreur" role="alert">{message}</p>}
    </form>
  );
}

/** Pop-up shown right after an email is sent: type the code, and you're in. */
function FenetreCode({ boite, retour }) {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState(null);
  const [occupe, setOccupe] = useState(false);
  const [pause, setPause] = useState(0); // seconds before another email can be sent
  const champ = useRef(null);
  const inscription = boite.type === 'email';

  useEffect(() => {
    champ.current?.focus();
    const touche = (e) => { if (e.key === 'Escape') retour(); };
    document.addEventListener('keydown', touche);
    document.body.classList.add('sans-defilement');
    return () => {
      document.removeEventListener('keydown', touche);
      document.body.classList.remove('sans-defilement');
    };
  }, [retour]);

  useEffect(() => {
    if (!pause) return undefined;
    const minuterie = setTimeout(() => setPause(pause - 1), 1000);
    return () => clearTimeout(minuterie);
  }, [pause]);

  const valider = async (e) => {
    e.preventDefault();
    setMessage(null);
    setOccupe(true);
    try {
      await verifierCode(boite.email, code, boite.type);
      garderBoite(null);
      // A new account goes back where it came from; a password reset continues on this page.
      if (inscription) {
        window.location.hash = `#/${retourSur(boite.retour)}`;
        feliciter(BIENVENUE);
      }
    } catch (err) {
      setMessage({ ok: false, texte: traduire(err) });
    } finally {
      setOccupe(false);
    }
  };

  const renvoyer = async () => {
    setMessage(null);
    try {
      if (inscription) await renvoyerEmail(boite.email);
      else await demanderNouveauMotDePasse(boite.email);
      setPause(60);
      setMessage({ ok: true, texte: "C'est renvoyé : regarde à nouveau ta boîte mail." });
    } catch (err) {
      setMessage({ ok: false, texte: traduire(err) });
    }
  };

  return (
    <div className="voile">
      <section className="fenetre" role="dialog" aria-modal="true" aria-labelledby="titre-fenetre">
        <button type="button" className="fermer" aria-label="Fermer et changer d'adresse" onClick={retour}>×</button>
        <h2 id="titre-fenetre" className="titre-fenetre">Entre ton code</h2>
        <p>
          Un code vient de partir à <b>{boite.email}</b>
          {inscription ? ' pour activer ton espace.' : ' pour choisir un nouveau mot de passe.'}
        </p>
        <form onSubmit={valider}>
          <label htmlFor="code" className="champ-label espace-haut">Code reçu par e-mail</label>
          <input id="code" ref={champ} className="champ-cadre champ-code" inputMode="numeric" autoComplete="one-time-code"
            maxLength={12} required value={code} onChange={(e) => setCode(e.target.value)} />
          <button type="submit" className="bouton-principal centre-contenu espace-haut" disabled={occupe}>
            {occupe ? 'Un instant…' : inscription ? 'Activer mon espace' : 'Valider le code'}
          </button>
        </form>
        {message && <p className={message.ok ? 'message' : 'message erreur'} role={message.ok ? 'status' : 'alert'}>{message.texte}</p>}
        <p className="discret espace-haut">
          Pas reçu d'ici une minute ? Regarde dans les spams ou l'onglet Promotions. Tu peux aussi simplement appuyer sur le bouton de l'e-mail.
        </p>
        <div className="actions-boite">
          <button type="button" className="lien" disabled={pause > 0} onClick={renvoyer}>
            {pause > 0 ? `Renvoyer l'e-mail (dans ${pause} s)` : "Renvoyer l'e-mail"}
          </button>
          <button type="button" className="lien" onClick={retour}>Changer d'adresse e-mail</button>
        </div>
      </section>
    </div>
  );
}

function Connexion({ inscription = false, retour = '' }) {
  const [mode, setMode] = useState(inscription ? 'inscription' : 'connexion'); // 'connexion' | 'inscription' | 'oubli'
  const apres = `#/${retourSur(retour)}`; // back to the page that asked for a space
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [accord, setAccord] = useState(false);
  const [message, setMessage] = useState(null);
  const [occupe, setOccupe] = useState(false);
  const [boite, setBoite] = useState(lireBoite); // an email was sent: { email, type }
  const [nonActive, setNonActive] = useState(false);

  const attendreEmail = (type) => {
    const nouvelle = { email: email.trim(), type, retour: retourSur(retour) };
    garderBoite(nouvelle);
    setBoite(nouvelle);
  };

  const envoyer = async (e) => {
    e.preventDefault();
    setMessage(null);
    setNonActive(false);
    setOccupe(true);
    try {
      if (mode === 'connexion') {
        await seConnecter(email, mdp);
        window.location.hash = apres;
      }
      if (mode === 'inscription') {
        const aConfirmer = await creerCompte(email, mdp);
        if (aConfirmer) attendreEmail('email');
        else window.location.hash = apres;
      }
      if (mode === 'oubli') {
        await demanderNouveauMotDePasse(email);
        attendreEmail('recovery');
      }
    } catch (err) {
      if (/email not confirmed/i.test(err?.message || '')) setNonActive(true);
      setMessage({ ok: false, texte: traduire(err) });
    } finally {
      setOccupe(false);
    }
  };

  const activerMaintenant = async () => {
    try {
      await renvoyerEmail(email);
      attendreEmail('email');
    } catch (err) {
      setMessage({ ok: false, texte: traduire(err) });
    }
  };

  const fermer = useCallback(() => { garderBoite(null); setBoite(null); }, []);

  const onglet = (cle, libelle) => (
    <button type="button" aria-pressed={mode === cle} onClick={() => { setMode(cle); setMessage(null); }}>{libelle}</button>
  );

  return (
    <>
      <p className="discret">
        Ton espace te permet d'écrire tes réponses, ton journal et tes habitudes, et de les retrouver sur tous tes
        appareils. C'est gratuit, et personne d'autre ne peut lire ce que tu écris.
      </p>
      <div className="bascule espace-haut" role="group" aria-label="Choisir">
        {onglet('connexion', 'Me connecter')}
        {onglet('inscription', 'Créer mon espace')}
      </div>
      <form className="carte espace-haut" onSubmit={envoyer}>
        <h2 className="titre-carte">
          {mode === 'connexion' ? 'Me connecter' : mode === 'inscription' ? 'Créer mon espace' : 'Mot de passe oublié'}
        </h2>
        {mode === 'oubli' && (
          <p className="discret">Indique ton adresse : tu recevras un e-mail pour choisir un nouveau mot de passe.</p>
        )}
        <label htmlFor="email" className="champ-label">Adresse e-mail</label>
        <input id="email" type="email" className="champ-cadre" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        {mode !== 'oubli' && (
          <ChampMotDePasse id="mdp" nouveau={mode === 'inscription'}
            libelle={`Mot de passe${mode === 'inscription' ? ' (8 caractères minimum)' : ''}`}
            value={mdp} onChange={setMdp} />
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
          </>
        )}
        <button type="submit" className="bouton-principal centre-contenu espace-haut"
          disabled={occupe || (mode === 'inscription' && !accord)}>
          {occupe ? 'Un instant…' : mode === 'connexion' ? 'Me connecter' : mode === 'inscription' ? 'Créer mon espace' : 'Recevoir l\'e-mail'}
        </button>
        {message && <p className={message.ok ? 'message' : 'message erreur'} role={message.ok ? 'status' : 'alert'}>{message.texte}</p>}
        {nonActive && (
          <button type="button" className="lien" onClick={activerMaintenant}>Recevoir un nouvel e-mail d'activation</button>
        )}
        {mode === 'connexion' && (
          <button type="button" className="lien espace-haut" onClick={() => { setMode('oubli'); setMessage(null); }}>
            Mot de passe oublié ?
          </button>
        )}
        {mode === 'oubli' && (
          <button type="button" className="lien espace-haut" onClick={() => setMode('connexion')}>Retour à la connexion</button>
        )}
      </form>
      {boite && <FenetreCode boite={boite} retour={fermer} />}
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

export default function Profil({ inscription = false, retour = '' }) {
  const compte = useCompte();
  const carnet = useCarnet();

  return (
    <>
      <h1 className="titre-page">Mon profil</h1>
      {compte.avis === 'lien-expire' && (
        <div className="carte carte-avis espace-bas" role="alert">
          <p>Ce lien n'est plus valable : il a déjà servi ou il a expiré. Connecte-toi, ou demande un nouvel e-mail.</p>
          <button type="button" className="lien" onClick={effacerAvis}>Fermer</button>
        </div>
      )}
      {!compte.disponible && (
        <>
          <p className="discret">Les comptes ne sont pas encore activés : tes réponses restent sur ce téléphone.</p>
          <button type="button" className="lien espace-haut" onClick={() => telecharger(carnet)}>Exporter mes données</button>
        </>
      )}
      {compte.disponible && compte.recuperation && <NouveauMotDePasse />}
      {compte.disponible && !compte.recuperation && (compte.session ? <MonEspace compte={compte} /> : <Connexion inscription={inscription} retour={retour} />)}
    </>
  );
}
