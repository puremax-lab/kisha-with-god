import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Profil from '../pages/Profil.jsx';
import Jour from '../pages/Jour.jsx';
import {
  ecrireReponse, enregistrerEntree, lireCarnet, rechargerCarnet, supprimerEntree,
} from '../lib/carnet.js';
import { demarrerSynchro, lireCompte, planifier, synchroniser } from '../lib/sync.js';

/** An in-memory stand-in for Supabase: one user's rows, as RLS would return them. */
function fauxSupabase(lignesInitiales = []) {
  const lignes = new Map(lignesInitiales.map((l) => [l.cle, l]));
  let ecouteur = () => {};
  return {
    lignes,
    auth: {
      onAuthStateChange(cb) { ecouteur = cb; return { data: { subscription: { unsubscribe() {} } } }; },
      emettre: (evenement, session) => ecouteur(evenement, session),
      signInWithPassword: vi.fn(async () => ({ error: null })),
      signUp: vi.fn(async () => ({ data: { session: null }, error: null })),
      signOut: vi.fn(async () => ({ error: null })),
      resetPasswordForEmail: vi.fn(async () => ({ error: null })),
      updateUser: vi.fn(async () => ({ error: null })),
      verifyOtp: vi.fn(async () => ({ error: null })),
      resend: vi.fn(async () => ({ error: null })),
    },
    from: () => ({
      select: async () => ({ data: [...lignes.values()].map(({ cle, valeur, maj }) => ({ cle, valeur, maj })), error: null }),
      upsert: async (nouvelles) => { nouvelles.forEach((l) => lignes.set(l.cle, l)); return { error: null }; },
      delete: () => ({ in: async (_colonne, cles) => { cles.forEach((c) => lignes.delete(c)); return { error: null }; } }),
    }),
    rpc: vi.fn(async () => ({ error: null })),
  };
}

const SESSION = { user: { id: 'u1', email: 'participant@example.com' } };
const ISO = (ms) => new Date(ms).toISOString();

async function connecter(client, session = SESSION) {
  demarrerSynchro(client);
  await act(async () => client.auth.emettre('SIGNED_IN', session));
  await act(async () => { await synchroniser(); });
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  rechargerCarnet();
  demarrerSynchro(fauxSupabase());
});

describe('sync rules', () => {
  const carnet = (modif) => ({ ...lireCarnet(), ...modif });

  it('keeps the most recent version of each element', () => {
    const plan = planifier(
      carnet({ reponses: { 1: { a: 'ici' }, 2: { a: 'ici' } }, meta: { 'reponses:1': 2000, 'reponses:2': 500 }, derniereSynchro: 100 }),
      [{ cle: 'reponses:1', valeur: { a: 'en ligne' }, maj: ISO(1000) }, { cle: 'reponses:2', valeur: { a: 'en ligne' }, maj: ISO(1000) }],
    );
    expect(plan.aPousser).toContain('reponses:1');
    expect(plan.aAppliquer).toEqual([{ cle: 'reponses:2', valeur: { a: 'en ligne' }, maj: 1000 }]);
  });

  it('does not bring back an element deleted on this phone', () => {
    const plan = planifier(carnet({ supprimes: ['journal:x'] }), [{ cle: 'journal:x', valeur: {}, maj: ISO(5000) }]);
    expect(plan.aAppliquer).toEqual([]);
  });

  it('removes here what another device deleted, but pushes what changed here', () => {
    const plan = planifier(carnet({
      journal: [{ id: 'vieux' }, { id: 'neuf' }],
      meta: { 'journal:vieux': 100, 'journal:neuf': 900, faits: 50, habitudes: 50 },
      derniereSynchro: 500,
    }), []);
    expect(plan.aRetirer.sort()).toEqual(['faits', 'habitudes', 'journal:vieux']);
    expect(plan.aPousser).toEqual(['journal:neuf']);
  });

  it('sends everything the first time', () => {
    const plan = planifier(carnet({ reponses: { 4: { a: 'x' } } }), []);
    expect(plan.aPousser).toEqual(['reponses:4', 'faits', 'habitudes']);
  });
});

describe('sync with the server', () => {
  it('sends the answers written before having an account', async () => {
    ecrireReponse(2, 'comprendre', 'Donner en secret');
    const client = fauxSupabase();
    await connecter(client);
    expect(client.lignes.get('reponses:2')).toMatchObject({ user_id: 'u1', valeur: { comprendre: 'Donner en secret' } });
    expect(lireCarnet().proprietaire).toBe('u1');
  });

  it('brings back what was written on another device', async () => {
    const client = fauxSupabase([{ cle: 'journal:j1', valeur: { id: 'j1', date: '2026-12-02', titre: 'Merci', texte: '…', categorie: '' }, maj: ISO(Date.now()) }]);
    await connecter(client);
    expect(lireCarnet().journal.map((e) => e.titre)).toEqual(['Merci']);
  });

  it('deletes online a page deleted on this phone', async () => {
    const client = fauxSupabase();
    enregistrerEntree({ id: 'j2', date: '2026-12-02', titre: 'Brouillon', texte: 'x', categorie: '' });
    await connecter(client);
    expect(client.lignes.has('journal:j2')).toBe(true);
    supprimerEntree('j2');
    await act(async () => { await synchroniser(); });
    expect(client.lignes.has('journal:j2')).toBe(false);
    expect(lireCarnet().supprimes).toEqual([]);
  });

  it('never mixes the notebook of another account', async () => {
    const premier = fauxSupabase();
    ecrireReponse(1, 'a', 'Réponse du premier compte');
    await connecter(premier);
    await act(async () => premier.auth.emettre('SIGNED_OUT', null));

    const second = fauxSupabase();
    await connecter(second, { user: { id: 'u2', email: 'autre@example.com' } });
    expect(second.lignes.has('reponses:1')).toBe(false);
    expect(lireCarnet().reponses).toEqual({});
  });
});

describe('profile page', () => {
  it('asks for explicit consent before creating a space', async () => {
    const client = fauxSupabase();
    demarrerSynchro(client);
    render(<Profil />);
    await userEvent.click(screen.getByRole('button', { name: 'Créer mon espace' }));
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'nouveau@example.com');
    await userEvent.type(screen.getByLabelText(/Mot de passe/), 'un-mot-de-passe');
    const creer = screen.getAllByRole('button', { name: 'Créer mon espace' }).at(-1);
    expect(creer).toBeDisabled();
    await userEvent.click(screen.getByRole('checkbox', { name: /J'accepte/ }));
    await userEvent.click(creer);
    expect(client.auth.signUp).toHaveBeenCalledWith(expect.objectContaining({ email: 'nouveau@example.com', password: 'un-mot-de-passe' }));
    expect(screen.getByRole('heading', { name: 'Vérifie ta boîte mail' })).toBeInTheDocument();
  });

  it('explains a wrong password in French', async () => {
    const client = fauxSupabase();
    client.auth.signInWithPassword.mockResolvedValue({ error: { message: 'Invalid login credentials' } });
    demarrerSynchro(client);
    render(<Profil />);
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'a@example.com');
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'faux');
    await userEvent.click(screen.getAllByRole('button', { name: 'Me connecter' }).at(-1));
    expect(screen.getByRole('alert')).toHaveTextContent('E-mail ou mot de passe incorrect.');
    expect(window.location.hash).toBe('');
  });

  it('opens the home page after signing in', async () => {
    window.location.hash = '#/profil';
    demarrerSynchro(fauxSupabase());
    render(<Profil />);
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'a@example.com');
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'bon-mot-de-passe');
    await userEvent.click(screen.getAllByRole('button', { name: 'Me connecter' }).at(-1));
    expect(window.location.hash).toBe('#/');
  });

  it('shows the space, saves on demand, and empties the phone on sign-out', async () => {
    ecrireReponse(1, 'a', 'Ma réponse');
    const client = fauxSupabase();
    await connecter(client);
    render(<Profil />);
    expect(screen.getByText('participant@example.com')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Tout est enregistré en ligne');
    await userEvent.click(screen.getByRole('button', { name: 'Me déconnecter' }));
    expect(client.auth.signOut).toHaveBeenCalled();
    expect(lireCarnet().reponses).toEqual({});
    expect(client.lignes.get('reponses:1').valeur).toEqual({ a: 'Ma réponse' }); // still online
  });

  it('does not erase unsent answers when the last sync fails on sign-out', async () => {
    const client = fauxSupabase();
    await connecter(client);
    ecrireReponse(1, 'a', 'Test A');
    client.from = () => ({ select: async () => ({ data: null, error: { message: 'réseau coupé' } }) });
    render(<Profil />);
    await userEvent.click(screen.getByRole('button', { name: 'Me déconnecter' }));
    expect(screen.getByRole('alert')).toHaveTextContent('n\'ont pas pu être envoyées');
    expect(client.auth.signOut).not.toHaveBeenCalled();
    expect(lireCarnet().reponses[1]).toEqual({ a: 'Test A' });

    await userEvent.click(screen.getByRole('button', { name: 'Me déconnecter quand même' }));
    expect(client.auth.signOut).toHaveBeenCalled();
  });

  it('sends an answer typed just before signing out', async () => {
    const client = fauxSupabase();
    await connecter(client);
    ecrireReponse(1, 'a', 'Test A'); // the automatic save has not run yet
    render(<Profil />);
    await userEvent.click(screen.getByRole('button', { name: 'Me déconnecter' }));
    await waitFor(() => expect(client.lignes.get('reponses:1')?.valeur).toEqual({ a: 'Test A' }));
  });

  it('deletes the account after confirmation', async () => {
    const client = fauxSupabase();
    await connecter(client);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<Profil />);
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer mon espace et mes données' }));
    expect(client.rpc).toHaveBeenCalledWith('supprimer_mon_compte');
    expect(client.auth.signOut).toHaveBeenCalled();
  });
});

describe('save indicator', () => {
  it('offers a manual save button once signed in', async () => {
    const client = fauxSupabase();
    await connecter(client);
    render(<Jour numero={1} />);
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Enregistré ✓');
  });
});

describe('emails: confirming an account and resetting a password', () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('shows a clear "check your inbox" screen and accepts the code from the email', async () => {
    const client = fauxSupabase();
    demarrerSynchro(client);
    render(<Profil />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Créer mon espace' })[0]);
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'nouvelle@example.com');
    await userEvent.type(screen.getByLabelText(/Mot de passe/), 'un-long-mot-de-passe');
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(screen.getAllByRole('button', { name: 'Créer mon espace' }).at(-1));

    expect(screen.getByRole('heading', { name: 'Vérifie ta boîte mail' })).toBeInTheDocument();
    expect(screen.getByText('nouvelle@example.com')).toBeInTheDocument();
    expect(screen.getByText(/spams/)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/Tape ici le code/), '123 456');
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }));
    expect(client.auth.verifyOtp).toHaveBeenCalledWith({ email: 'nouvelle@example.com', token: '123456', type: 'email' });
    expect(window.location.hash).toBe('#/');
  });

  it('sends the email again, then waits a minute before allowing it again', async () => {
    const client = fauxSupabase();
    sessionStorage.setItem('kwg-boite-mail', JSON.stringify({ email: 'a@example.com', type: 'email' }));
    demarrerSynchro(client);
    render(<Profil />);
    await userEvent.click(screen.getByRole('button', { name: "Renvoyer l'e-mail" }));
    expect(client.auth.resend).toHaveBeenCalledWith(expect.objectContaining({ type: 'signup', email: 'a@example.com' }));
    expect(screen.getByRole('button', { name: /Renvoyer l'e-mail \(dans 60 s\)/ })).toBeDisabled();
  });

  it('opens the account from the email link, on any device', async () => {
    const client = fauxSupabase();
    window.history.replaceState(null, '', '/?token_hash=abc&type=email');
    await act(async () => { demarrerSynchro(client); });
    expect(client.auth.verifyOtp).toHaveBeenCalledWith({ token_hash: 'abc', type: 'email' });
    expect(window.location.search).toBe(''); // a one-time token does not stay in the address
    expect(window.location.hash).toBe('#/');
    expect(lireCompte().avis).toBe('active');
  });

  it('explains an expired link', async () => {
    const client = fauxSupabase();
    client.auth.verifyOtp.mockResolvedValue({ error: { message: 'Token has expired or is invalid' } });
    window.history.replaceState(null, '', '/?token_hash=vieux&type=email');
    await act(async () => { demarrerSynchro(client); });
    render(<Profil />);
    expect(screen.getByRole('alert')).toHaveTextContent("Ce lien n'est plus valable");
  });

  it('asks for a new password after the reset link', async () => {
    const client = fauxSupabase();
    window.history.replaceState(null, '', '/?token_hash=xyz&type=recovery');
    await act(async () => { demarrerSynchro(client); });
    await act(async () => client.auth.emettre('SIGNED_IN', SESSION));
    render(<Profil />);
    await userEvent.type(screen.getByLabelText(/Nouveau mot de passe/), 'nouveau-mot-de-passe');
    await userEvent.click(screen.getByRole('button', { name: 'Afficher' }));
    expect(screen.getByLabelText(/Nouveau mot de passe/)).toHaveAttribute('type', 'text');
    await userEvent.click(screen.getByRole('button', { name: 'Changer mon mot de passe' }));
    expect(client.auth.updateUser).toHaveBeenCalledWith({ password: 'nouveau-mot-de-passe' });
    expect(window.location.hash).toBe('#/');
  });
});
