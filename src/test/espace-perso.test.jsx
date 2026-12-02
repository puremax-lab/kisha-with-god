import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';
import Bilan from '../pages/Bilan.jsx';
import BilanForm from '../pages/BilanForm.jsx';
import EntreeJournal from '../pages/EntreeJournal.jsx';
import Habitudes from '../pages/Habitudes.jsx';
import Journal from '../pages/Journal.jsx';
import { basculerCoche, ecrireBilan, ecrireReponse, enregistrerEntree, rechargerCarnet } from '../lib/carnet.js';

const stocke = () => JSON.parse(localStorage.getItem('kwg-carnet-v1'));

beforeEach(() => {
  localStorage.clear();
  rechargerCarnet();
  window.location.hash = '';
});

describe('journal', () => {
  it('writes a new page, saved as it is typed, then lists it', async () => {
    render(<EntreeJournal aujourdhui={new Date(2026, 11, 2)} />);
    await userEvent.type(screen.getByLabelText('Titre (facultatif)'), 'Servir sans être vu');
    await userEvent.type(screen.getByLabelText('Ce que je porte sur mon cœur'), 'Un service discret');
    await userEvent.selectOptions(screen.getByLabelText('Type (facultatif)'), 'reflexion');
    expect(stocke().journal).toEqual([expect.objectContaining({
      date: '2026-12-02', titre: 'Servir sans être vu', texte: 'Un service discret', categorie: 'reflexion',
    })]);

    render(<Journal />);
    expect(screen.getByRole('heading', { name: 'Mercredi 2 décembre 2026' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Servir sans être vu/ })).toHaveTextContent('Réflexion');
  });

  it('does not keep an empty new page', () => {
    render(<EntreeJournal aujourdhui={new Date(2026, 11, 2)} />);
    expect(localStorage.getItem('kwg-carnet-v1')).toBeNull();
  });

  it('starts from a suggested question', () => {
    render(<EntreeJournal piste={1} aujourdhui={new Date(2026, 11, 2)} />);
    expect(screen.getByLabelText('Titre (facultatif)')).toHaveValue('Qu\'aimerais-je confier à Dieu ?');
  });

  it('searches, filters, and shows the day sheets without copying them', async () => {
    enregistrerEntree({ id: 'a', date: '2026-12-01', titre: 'Merci', texte: 'Pour ma famille', categorie: 'gratitude' });
    enregistrerEntree({ id: 'b', date: '2026-12-02', titre: 'Prière du soir', texte: 'Seigneur…', categorie: 'priere' });
    ecrireReponse(3, 'comprendre', 'La Parole est utile');
    render(<Journal />);
    expect(screen.getAllByRole('link', { name: /Merci|Prière du soir|Jour 3/ })).toHaveLength(3);
    expect(screen.getByRole('link', { name: /Jour 3 · Comprendre la Parole pour la vivre/ })).toHaveAttribute('href', '#/jour/3');
    expect(stocke().journal).toHaveLength(2); // the day sheet is not duplicated

    await userEvent.click(screen.getByRole('button', { name: 'Gratitude' }));
    expect(screen.getByRole('link', { name: /Merci/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Prière du soir/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Tout' }));
    await userEvent.type(screen.getByLabelText('Rechercher dans mon journal'), 'seigneur');
    expect(screen.getByRole('link', { name: /Prière du soir/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Merci/ })).not.toBeInTheDocument();
  });

  it('deletes a page after confirmation', async () => {
    enregistrerEntree({ id: 'a', date: '2026-12-01', titre: 'Merci', texte: 'Pour ma famille', categorie: '' });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<EntreeJournal id="a" />);
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer cette page' }));
    expect(stocke().journal).toEqual([]);
    expect(window.location.hash).toBe('#/journal');
  });
});

describe('habits', () => {
  it('ticks today\'s habits and shows the week', async () => {
    render(<Habitudes aujourdhui={new Date(2026, 11, 2)} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Prier' }));
    expect(stocke().coches['2026-12-02']).toEqual(['prier']);
    const ligne = screen.getByRole('row', { name: /^Prier/ });
    expect(within(ligne).getByRole('img', { name: 'mercredi 2 décembre : fait' })).toBeInTheDocument();
    expect(within(ligne).getByRole('img', { name: 'mardi 1er décembre : pas coché' })).toBeInTheDocument();
  });

  it('counts the month on the days that have passed, without resetting', async () => {
    basculerCoche('2026-12-01', 'prier');
    basculerCoche('2026-12-03', 'prier');
    render(<Habitudes aujourdhui={new Date(2026, 11, 3)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Mois' }));
    const prier = screen.getAllByText('Prier').at(-1).closest('div');
    expect(prier).toHaveTextContent('2 jours sur 3');
  });

  it('adds, renames and pauses habits', async () => {
    render(<Habitudes aujourdhui={new Date(2026, 11, 2)} />);
    await userEvent.click(screen.getByRole('button', { name: '+ Ajouter ou modifier mes habitudes' }));
    await userEvent.type(screen.getByLabelText('Nouvelle habitude'), 'Se lever à 6 h');
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));
    const pauses = screen.getAllByRole('button', { name: 'Active' });
    await userEvent.click(pauses[2]); // "Méditer"
    await userEvent.click(screen.getByRole('button', { name: 'Terminé' }));
    expect(screen.getByRole('checkbox', { name: 'Se lever à 6 h' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Méditer' })).not.toBeInTheDocument();
  });

  it('keeps the word of the day', async () => {
    render(<Habitudes aujourdhui={new Date(2026, 11, 2)} />);
    await userEvent.type(screen.getByLabelText('Le mot'), 'Grâce');
    expect(stocke().mots['2026-12-02']).toEqual({ mot: 'Grâce' });
  });
});

describe('reviews', () => {
  it('invites to the starting review, then quotes it', async () => {
    render(<Bilan aujourdhui={new Date(2026, 11, 2)} />);
    expect(screen.getByRole('link', { name: /Faire mon bilan de départ/ })).toHaveAttribute('href', '#/bilan/initial');
    await act(async () => ecrireBilan('initial', 'relation', 'Sincère, mais pas assez régulière'));
    expect(screen.getByText('« Sincère, mais pas assez régulière »')).toBeInTheDocument();
    const frise = screen.getByRole('list');
    expect(within(frise).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '#/bilan/initial', '#/bilan/semaine-1', '#/bilan/semaine-2', '#/bilan/semaine-3', '#/bilan/semaine-4', '#/bilan/final',
    ]);
  });

  it('saves a Sunday review', async () => {
    render(<BilanForm id="semaine-1" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Bilan de la semaine 1' })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Qu\'ai-je découvert sur Dieu ?'), 'La patience');
    expect(stocke().bilans['semaine-1']).toEqual({ dieu: 'La patience' });
  });

  it('asks for three goals at the start and shows them again in the final review', async () => {
    render(<BilanForm id="initial" />);
    await userEvent.type(screen.getByLabelText('Mon premier objectif'), 'Lire chaque matin');
    await userEvent.type(screen.getAllByLabelText('Un petit pas pour y arriver')[0], 'Bible sur la table');
    cleanup();
    render(<BilanForm id="final" />);
    const objectifs = screen.getByRole('heading', { name: 'Relire mes trois objectifs' }).closest('section');
    expect(within(objectifs).getByText(/Lire chaque matin/)).toHaveTextContent('Lire chaque matin · Bible sur la table');
    await userEvent.type(screen.getByLabelText('Ma prière pour la suite'), 'Merci');
    expect(stocke().bilans.final).toEqual({ consecration: 'Merci' });
  });

  it('counts this week\'s ticked habits', () => {
    basculerCoche('2026-11-30', 'prier'); // Monday
    basculerCoche('2026-12-02', 'bible');
    basculerCoche('2026-11-29', 'prier'); // previous Sunday: not this week
    render(<Bilan aujourdhui={new Date(2026, 11, 2)} />);
    expect(screen.getByText('habitudes cochées cette semaine').previousSibling).toHaveTextContent('2');
  });
});

describe('home', () => {
  it('invites to the starting review until it is begun', async () => {
    render(<App />);
    expect(screen.getByRole('link', { name: /Commence par ton bilan de départ/ })).toBeInTheDocument();
    await act(async () => ecrireBilan('initial', 'relation', 'Sincère'));
    expect(screen.queryByRole('link', { name: /Commence par ton bilan de départ/ })).not.toBeInTheDocument();
  });

  it('opens each tab', async () => {
    for (const [hash, titre] of [['#/journal', 'Mon journal'], ['#/habitudes', 'Mes habitudes'], ['#/bilan', 'Mon bilan']]) {
      window.location.hash = hash;
      const { unmount } = render(<App />);
      expect(screen.getByRole('heading', { level: 1, name: titre })).toBeInTheDocument();
      unmount();
    }
  });
});
