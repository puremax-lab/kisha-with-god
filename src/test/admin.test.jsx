import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Admin from '../pages/Admin.jsx';
import AdminJour from '../pages/AdminJour.jsx';
import Programme from '../pages/Programme.jsx';
import Profil from '../pages/Profil.jsx';
import { rechargerCarnet } from '../lib/carnet.js';
import { demarrerContenu, fusionner } from '../lib/contenu.js';
import { demarrerSynchro } from '../lib/sync.js';
import { JOURS_PROGRAMME } from '../data/programme.js';

/** A stand-in for Supabase that applies the same rules as the real policies. */
function fauxSupabase({ admin = false, jours = [] } = {}) {
  const lignes = new Map(jours.map((j) => [j.numero, { programme: 'decembre-2026', ...j }]));
  let ecouteur = () => {};
  // A promise that can still be narrowed with .eq(), like a Supabase query.
  const requete = (source, filtres = []) => Object.assign(
    Promise.resolve({ data: source().filter((l) => filtres.every(([c, v]) => l[c] === v)), error: null }),
    { eq: (colonne, valeur) => requete(source, [...filtres, [colonne, valeur]]) },
  );
  return {
    lignes,
    auth: {
      onAuthStateChange(cb) { ecouteur = cb; return { data: { subscription: { unsubscribe() {} } } }; },
      emettre: (evenement, session) => ecouteur(evenement, session),
      signOut: vi.fn(async () => ({ error: null })),
    },
    rpc: vi.fn(async (nom) => ({ data: nom === 'est_admin' ? admin : null, error: null })),
    from: (table) => (table === 'jours' ? {
      // RLS: drafts are only returned to an admin.
      select: () => requete(() => [...lignes.values()].filter((l) => l.publie || admin)),
      upsert: vi.fn(async (ligne) => {
        if (!admin) return { error: { code: '42501', message: 'new row violates row-level security policy' } };
        lignes.set(ligne.numero, ligne);
        return { error: null };
      }),
    } : {
      select: async () => ({ data: [], error: null }),
      upsert: async () => ({ error: null }),
    }),
  };
}

const LIGNE = (numero, modif = {}) => ({
  numero, pilier: 'A Heart to Serve', titre: `Titre de Kisha ${numero}`, passage: 'Matthieu 6:1-4',
  questions: [{ id: 'q1', etape: 'examiner', texte: 'Question de Kisha ?' }],
  action: 'Agir', priere: 'Prier', soir: 'Le soir ?', publie: true, ...modif,
});

async function connecter(client) {
  demarrerSynchro(client);
  await demarrerContenu(client);
  await act(async () => client.auth.emettre('SIGNED_IN', { user: { id: 'k1', email: 'kisha@example.com' } }));
}

beforeEach(() => {
  localStorage.clear();
  rechargerCarnet();
  window.location.hash = '';
});

describe('content shown to participants', () => {
  it('replaces the starter content with what Kisha wrote', () => {
    const jour = fusionner(JOURS_PROGRAMME[1], LIGNE(2, { pilier: 'Faith in Action' }));
    expect(jour.titre).toBe('Titre de Kisha 2');
    expect(jour.pilier).toEqual({ name: 'Faith in Action', fr: 'vivre sa foi dans ses relations' });
    expect(jour.date).toEqual(JOURS_PROGRAMME[1].date);
  });

  it('shows published days and keeps the starter content for drafts', async () => {
    const client = fauxSupabase({ jours: [LIGNE(2), LIGNE(3, { publie: false })] });
    await demarrerContenu(client);
    render(<Programme aujourdhui={new Date(2026, 11, 2)} />);
    expect(screen.getByRole('link', { name: /Titre de Kisha 2/ })).toBeInTheDocument();
    expect(screen.queryByText('Titre de Kisha 3')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Comprendre la Parole pour la vivre/ })).toBeInTheDocument();
  });

  it('keeps the published days for offline use', async () => {
    await demarrerContenu(fauxSupabase({ jours: [LIGNE(2)] }));
    await demarrerContenu(null); // offline: no server
    render(<Programme aujourdhui={new Date(2026, 11, 2)} />);
    expect(screen.getByRole('link', { name: /Titre de Kisha 2/ })).toBeInTheDocument();
  });
});

describe('admin access', () => {
  it('asks to sign in', async () => {
    demarrerSynchro(fauxSupabase());
    render(<Admin />);
    expect(screen.getByText(/Connecte-toi avec ton compte admin/)).toBeInTheDocument();
  });

  it('refuses a participant who is not an admin', async () => {
    await connecter(fauxSupabase({ admin: false }));
    render(<Admin />);
    expect(await screen.findByText(/réservé à l'administratrice/)).toBeInTheDocument();
  });

  it('lists the 31 days with their status for the admin', async () => {
    await connecter(fauxSupabase({ admin: true, jours: [LIGNE(1), LIGNE(2, { publie: false })] }));
    render(<Admin />);
    const liste = await screen.findByRole('list');
    expect(within(liste).getAllByRole('link')).toHaveLength(31);
    expect(screen.getByText('publiés').previousSibling).toHaveTextContent('1');
    expect(screen.getByText('brouillons').previousSibling).toHaveTextContent('1');
    expect(screen.getByText('à écrire').previousSibling).toHaveTextContent('29');
    expect(within(liste).getByRole('link', { name: /Départ : Comprendre la Parole pour la vivre/ })).toHaveTextContent('À écrire');
  });

  it('shows the admin link in the profile only to the admin', async () => {
    await connecter(fauxSupabase({ admin: true }));
    render(<Profil />);
    expect(await screen.findByRole('link', { name: /Espace admin/ })).toHaveAttribute('href', '#/admin');
  });
});

describe('writing a day', () => {
  it('starts from the starter content, then publishes', async () => {
    const client = fauxSupabase({ admin: true });
    await connecter(client);
    render(<AdminJour numero={3} />);
    const titre = await screen.findByLabelText('Titre du jour');
    expect(titre).toHaveValue('Comprendre la Parole pour la vivre');

    await userEvent.clear(titre);
    await userEvent.type(titre, 'La Parole vivante');
    await userEvent.click(screen.getByRole('button', { name: '+ Ajouter une question' }));
    await userEvent.type(screen.getByLabelText('Question 4'), 'Quel verset me parle ?');
    expect(screen.getByRole('status')).toHaveTextContent('Modifications non enregistrées');

    await userEvent.click(screen.getByRole('button', { name: 'Publier le jour 3' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Publié : le jour est en ligne.'));
    const enregistre = client.lignes.get(3);
    expect(enregistre).toMatchObject({ titre: 'La Parole vivante', publie: true, programme: 'decembre-2026' });
    expect(enregistre.questions.map((q) => q.texte)).toEqual([
      'Quelle question amène Jésus à raconter cette parabole ?',
      'Que nous apprend sa réponse sur la manière d\'être le prochain de quelqu\'un ?',
      'Est-ce que je prends vraiment le temps de comprendre ce que je lis dans la Bible ?',
      'Quel verset me parle ?',
    ]);
    expect(screen.getByRole('button', { name: 'Retirer du site' })).toBeInTheDocument();

    // Participants now see it.
    render(<Programme aujourdhui={new Date(2026, 11, 3)} />);
    expect(screen.getByRole('link', { name: /La Parole vivante/ })).toBeInTheDocument();
  });

  it('keeps a draft off the site', async () => {
    const client = fauxSupabase({ admin: true });
    await connecter(client);
    render(<AdminJour numero={4} />);
    await userEvent.type(await screen.findByLabelText('Titre du jour'), ' (brouillon)');
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer le brouillon' }));
    await waitFor(() => expect(client.lignes.get(4)).toMatchObject({ publie: false }));
    render(<Programme aujourdhui={new Date(2026, 11, 4)} />);
    expect(screen.queryByText(/\(brouillon\)/)).not.toBeInTheDocument();
  });

  it('reorders and removes questions, and requires a title', async () => {
    const client = fauxSupabase({ admin: true });
    await connecter(client);
    render(<AdminJour numero={5} />);
    await screen.findByLabelText('Titre du jour');
    await userEvent.click(screen.getByRole('button', { name: 'Descendre la question 1' }));
    expect(screen.getByLabelText('Question 1')).toHaveValue('Que conseille Jean aux personnes qui l\'interrogent ?');
    await userEvent.click(screen.getByRole('button', { name: 'Retirer la question 3' }));
    expect(screen.queryByLabelText('Question 3')).not.toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Titre du jour'));
    await userEvent.click(screen.getByRole('button', { name: 'Publier le jour 5' }));
    expect(screen.getByRole('status')).toHaveTextContent('Le titre du jour est obligatoire.');
    expect(client.lignes.has(5)).toBe(false);
  });

  it('previews the day as participants will see it, without saving answers', async () => {
    await connecter(fauxSupabase({ admin: true }));
    render(<AdminJour numero={2} />);
    await screen.findByLabelText('Titre du jour');
    await userEvent.click(screen.getByRole('button', { name: 'Aperçu' }));
    const apercu = screen.getByRole('region', { name: 'Aperçu du jour 2' });
    expect(within(apercu).getByRole('heading', { level: 1, name: 'Servir avec humilité' })).toBeInTheDocument();
    await userEvent.type(within(apercu).getByLabelText('Pourquoi Pierre est-il surpris lorsque Jésus lui lave les pieds ?'), 'x');
    expect(JSON.parse(localStorage.getItem('kwg-carnet-v1') || '{}').reponses?.['2']).toBeUndefined();
  });
});
