import { useEffect, useState } from 'react';
import { JOURS_PROGRAMME, PILIERS } from '../data/programme.js';
import { chargerJoursAdmin, enregistrerJour, fusionner } from '../lib/contenu.js';
import { useAdmin } from '../lib/admin.js';
import { dateLongue, majuscule } from '../lib/dates.js';
import { nouvelId } from '../lib/carnet.js';
import { AccesAdmin, statutAdmin } from './Admin.jsx';
import Jour from './Jour.jsx';

const ETAPES = { comprendre: 'Comprendre', examiner: 'M\'examiner' };

/** The form starts from what Kisha saved, or from the starter content of the day. */
function formulaireDepuis(depart, ligne) {
  const source = ligne || {
    pilier: depart.pilier.name, titre: depart.titre, passage: depart.passage,
    questions: depart.questions, action: depart.action, priere: depart.priere, soir: depart.soir, publie: false,
  };
  return { ...source, questions: source.questions.map((q) => ({ ...q })) };
}

function Champ({ id, label, valeur, onChange, long = false, aide }) {
  return (
    <div className="champ-bloc">
      <label htmlFor={id} className="champ-label fort">{label}</label>
      {aide && <p className="discret">{aide}</p>}
      {long
        ? <textarea id={id} className="champ-cadre champ-zone" rows={3} value={valeur} onChange={(e) => onChange(e.target.value)} />
        : <input id={id} type="text" className="champ-cadre" value={valeur} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

function Editeur({ numero }) {
  const depart = JOURS_PROGRAMME[numero - 1];
  const [ligne, setLigne] = useState(undefined); // undefined while loading
  const [form, setForm] = useState(null);
  const [modifie, setModifie] = useState(false);
  const [message, setMessage] = useState(null);
  const [attente, setAttente] = useState(false);
  const [apercu, setApercu] = useState(false);

  useEffect(() => {
    chargerJoursAdmin()
      .then((lignes) => { setLigne(lignes[numero] || null); setForm(formulaireDepuis(depart, lignes[numero])); })
      .catch(() => setMessage({ ok: false, texte: 'Impossible de charger ce jour. Vérifie ta connexion.' }));
  }, [numero, depart]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!modifie) return undefined;
    const prevenir = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', prevenir);
    return () => window.removeEventListener('beforeunload', prevenir);
  }, [modifie]);

  if (!form) return message ? <p className="message erreur" role="alert">{message.texte}</p> : <p className="vide">Chargement…</p>;

  const changer = (cle, valeur) => { setForm({ ...form, [cle]: valeur }); setModifie(true); setMessage(null); };
  const changerQuestion = (i, modif) => changer('questions', form.questions.map((q, k) => (k === i ? { ...q, ...modif } : q)));
  const deplacer = (i, sens) => {
    const qs = [...form.questions];
    [qs[i], qs[i + sens]] = [qs[i + sens], qs[i]];
    changer('questions', qs);
  };

  const enregistrer = async (publie) => {
    if (!form.titre.trim()) {
      setMessage({ ok: false, texte: 'Le titre du jour est obligatoire.' });
      return;
    }
    const questions = form.questions.filter((q) => q.texte.trim()).map((q) => ({ ...q, texte: q.texte.trim() }));
    const suivante = {
      numero, pilier: form.pilier, titre: form.titre.trim(), passage: form.passage.trim(), questions,
      action: form.action.trim(), priere: form.priere.trim(), soir: form.soir.trim(), publie,
    };
    setAttente(true);
    try {
      await enregistrerJour(suivante);
      setLigne(suivante);
      setForm(formulaireDepuis(depart, suivante));
      setModifie(false);
      setMessage({ ok: true, texte: publie ? (ligne?.publie ? 'Enregistré : la mise à jour est en ligne.' : 'Publié : le jour est en ligne.') : 'Brouillon enregistré.' });
    } catch {
      setMessage({ ok: false, texte: 'L\'enregistrement n\'a pas marché. Vérifie ta connexion et réessaie.' });
    } finally {
      setAttente(false);
    }
  };

  const statut = statutAdmin(ligne);
  const publie = ligne?.publie === true;

  return (
    <article>
      <div className="fiche-haut">
        <a href="#/admin" className="retour" aria-label="Retour à la liste des jours">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </a>
        <span className="fiche-numero">Jour {numero} · {dateLongue(depart.date)}</span>
        <span className={`etat-admin ${statut}`}>{{ publie: 'Publié', brouillon: 'Brouillon', 'a-ecrire': 'Pas encore écrit' }[statut]}</span>
      </div>
      <h1 className="titre-fiche">Écrire le jour {numero}</h1>
      {!ligne && <p className="discret">Le formulaire part du contenu de départ : modifie-le, puis enregistre ou publie.</p>}

      <div className="champ-bloc">
        <label htmlFor="a-pilier" className="champ-label fort">Pilier</label>
        <select id="a-pilier" className="champ-cadre" value={form.pilier} onChange={(e) => changer('pilier', e.target.value)}>
          {PILIERS.map((p) => <option key={p.name} value={p.name}>{p.name} — {p.fr}</option>)}
        </select>
      </div>
      <Champ id="a-titre" label="Titre du jour" valeur={form.titre} onChange={(v) => changer('titre', v)} />
      <Champ id="a-passage" label="Passage à lire" valeur={form.passage} onChange={(v) => changer('passage', v)} />

      <h2 className="sous-titre">Questions <span className="discret">(autant que tu veux)</span></h2>
      <ol className="questions-admin">
        {form.questions.map((q, i) => (
          <li key={q.id} className="question-admin">
            <div className="question-admin-haut">
              <label htmlFor={`a-etape-${q.id}`} className="visuellement-cache">Étape de la question {i + 1}</label>
              <select id={`a-etape-${q.id}`} className="puce" value={q.etape} onChange={(e) => changerQuestion(i, { etape: e.target.value })}>
                {Object.entries(ETAPES).map(([cle, libelle]) => <option key={cle} value={cle}>{libelle}</option>)}
              </select>
              <span className="outils">
                <button type="button" aria-label={`Monter la question ${i + 1}`} disabled={i === 0} onClick={() => deplacer(i, -1)}>↑</button>
                <button type="button" aria-label={`Descendre la question ${i + 1}`} disabled={i === form.questions.length - 1} onClick={() => deplacer(i, 1)}>↓</button>
                <button type="button" aria-label={`Retirer la question ${i + 1}`} onClick={() => changer('questions', form.questions.filter((_, k) => k !== i))}>×</button>
              </span>
            </div>
            <label htmlFor={`a-q-${q.id}`} className="visuellement-cache">Question {i + 1}</label>
            <textarea id={`a-q-${q.id}`} className="champ-cadre champ-zone" rows={2} value={q.texte}
              onChange={(e) => changerQuestion(i, { texte: e.target.value })} />
          </li>
        ))}
      </ol>
      <button type="button" className="lien" disabled={form.questions.length >= 20}
        onClick={() => changer('questions', [...form.questions, { id: `q${nouvelId().slice(0, 8)}`, etape: 'examiner', texte: '' }])}>
        + Ajouter une question
      </button>

      <Champ id="a-action" label="Action concrète" valeur={form.action} long onChange={(v) => changer('action', v)} />
      <Champ id="a-priere" label="Sujet de prière" valeur={form.priere} long onChange={(v) => changer('priere', v)} />
      <Champ id="a-soir" label="Question du soir" valeur={form.soir} long onChange={(v) => changer('soir', v)} />

      <div className="barre-admin">
        <p className={message && !message.ok ? 'message erreur' : 'message'} role="status">
          {message ? message.texte : modifie ? 'Modifications non enregistrées' : ''}
        </p>
        <div className="boutons-admin">
          <button type="button" className="bouton-secondaire" onClick={() => setApercu(!apercu)} aria-expanded={apercu}>
            {apercu ? 'Fermer l\'aperçu' : 'Aperçu'}
          </button>
          {publie ? (
            <>
              <button type="button" className="bouton-secondaire" disabled={attente} onClick={() => enregistrer(false)}>Retirer du site</button>
              <button type="button" className="bouton-principal" disabled={attente} onClick={() => enregistrer(true)}>Enregistrer</button>
            </>
          ) : (
            <>
              <button type="button" className="bouton-secondaire" disabled={attente} onClick={() => enregistrer(false)}>Enregistrer le brouillon</button>
              <button type="button" className="bouton-principal" disabled={attente} onClick={() => enregistrer(true)}>Publier le jour {numero}</button>
            </>
          )}
        </div>
      </div>

      {apercu && (
        <section className="apercu" aria-label={`Aperçu du jour ${numero}`}>
          <Jour numero={numero} apercu={fusionner(depart, { ...form, questions: form.questions.filter((q) => q.texte.trim()) })} />
        </section>
      )}
      <p className="discret centre espace-haut">{majuscule(dateLongue(depart.date))} · les participants voient la version publiée.</p>
    </article>
  );
}

export default function AdminJour({ numero }) {
  const etat = useAdmin();
  return <AccesAdmin etat={etat}><Editeur numero={numero} /></AccesAdmin>;
}
