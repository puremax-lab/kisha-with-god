import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';
import { rechargerCarnet } from '../lib/carnet.js';
import { retourSur } from '../lib/acces.js';
import { demarrerSynchro } from '../lib/sync.js';

function fauxSupabase() {
  let ecouteur = () => {};
  return {
    auth: {
      onAuthStateChange(cb) { ecouteur = cb; return { data: { subscription: { unsubscribe() {} } } }; },
      emettre: (evenement, session) => ecouteur(evenement, session),
      signUp: vi.fn(async () => ({ data: { session: { user: { id: 'n1' } } }, error: null })),
      signOut: vi.fn(async () => ({ error: null })),
    },
    from: () => ({
      select: async () => ({ data: [], error: null }),
      upsert: async () => ({ error: null }),
    }),
    rpc: vi.fn(async () => ({ data: false, error: null })),
  };
}

async function ouvrir(route, session = null) {
  const client = fauxSupabase();
  demarrerSynchro(client);
  await act(async () => client.auth.emettre('INITIAL_SESSION', session));
  window.location.hash = route;
  render(<App />);
  return client;
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  rechargerCarnet();
});

describe('a visitor without a space', () => {
  it('reads the day sheet, with nowhere to type, and is invited to create a space', async () => {
    await ouvrir('#/jour/2');
    expect(screen.getByRole('heading', { level: 1, name: 'Servir avec humilité' })).toBeInTheDocument();
    expect(screen.getByText('Pourquoi Pierre est-il surpris lorsque Jésus lui lave les pieds ?')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Terminer ma journée' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Créer mon espace/ })[0])
      .toHaveAttribute('href', '#/profil?inscription=1&retour=jour%2F2');
  });

  it('sees what the journal, habits and reviews are for, then an invitation', async () => {
    for (const [route, titre] of [['#/journal', 'Mon journal'], ['#/habitudes', 'Mes habitudes'], ['#/bilan', 'Mon bilan']]) {
      await ouvrir(route);
      expect(screen.getByRole('heading', { level: 1, name: titre })).toBeInTheDocument();
      expect(screen.getByText('Privé : personne d\'autre ne peut lire ce que tu écris')).toBeInTheDocument();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      cleanup();
    }
  });

  it('cannot open a journal page or a review form directly', async () => {
    await ouvrir('#/journal/nouveau');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Créer mon espace/ }).length).toBeGreaterThan(0);
  });

  it('comes back to the day after creating a space', async () => {
    const client = await ouvrir('#/profil?inscription=1&retour=jour/2');
    expect(screen.getByRole('heading', { name: 'Créer mon espace' })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Adresse e-mail'), 'nouvelle@example.com');
    await userEvent.type(screen.getByLabelText(/Mot de passe/), 'un-long-mot-de-passe');
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(screen.getAllByRole('button', { name: 'Créer mon espace' }).at(-1));
    expect(client.auth.signUp).toHaveBeenCalled();
    expect(window.location.hash).toBe('#/jour/2');
  });

  it('only follows known pages after signing in', () => {
    expect(retourSur('jour/2')).toBe('jour/2');
    expect(retourSur('//ailleurs.example')).toBe('');
    expect(retourSur('javascript:alert(1)')).toBe('');
  });
});

describe('a participant with a space', () => {
  it('writes in the day sheet', async () => {
    await ouvrir('#/jour/2', { user: { id: 'u1', email: 'p@example.com' } });
    expect(screen.getByLabelText('Pourquoi Pierre est-il surpris lorsque Jésus lui lave les pieds ?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Terminer ma journée' })).toBeInTheDocument();
  });
});
