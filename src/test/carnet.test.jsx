import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';
import Jour from '../pages/Jour.jsx';
import Programme from '../pages/Programme.jsx';
import { rechargerCarnet } from '../lib/carnet.js';

beforeEach(() => {
  localStorage.clear();
  rechargerCarnet();
});

describe('programme page', () => {
  it('opens on the week of today and shows every day with its status', () => {
    render(<Programme aujourdhui={new Date(2026, 11, 9)} />);
    expect(screen.getByRole('button', { name: '7 – 13' })).toHaveAttribute('aria-pressed', 'true');
    const jours = within(screen.getByRole('list', { name: 'Jours de la semaine' })).getAllByRole('listitem');
    expect(jours).toHaveLength(7);
    const aujourdhui = screen.getByRole('link', { current: 'date' });
    expect(aujourdhui).toHaveAttribute('href', '#/jour/9');
    expect(aujourdhui).toHaveTextContent('Mettre ses dons au service des autres');
    expect(aujourdhui).toHaveTextContent('À faire');
  });

  it('changes week', async () => {
    render(<Programme aujourdhui={new Date(2026, 11, 2)} />);
    await userEvent.click(screen.getByRole('button', { name: '28 – 31' }));
    expect(within(screen.getByRole('list', { name: 'Jours de la semaine' })).getAllByRole('listitem')).toHaveLength(4);
    expect(screen.getByRole('link', { name: /Continuer à marcher avec Dieu/ })).toHaveTextContent('+ bilan final');
  });
});

describe('day sheet', () => {
  it('shows the five steps with the content of the day', () => {
    render(<Jour numero={1} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Aimer par nos actes' })).toBeInTheDocument();
    const titres = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titres).toEqual(['Lire', 'Comprendre', 'M\'examiner', 'Mettre en pratique', 'Prier et écrire']);
    expect(screen.getByRole('region', { name: 'Lire' })).toHaveTextContent('1 Corinthiens 13:4-7 ; 1 Jean 3:16-18');
    expect(screen.getByLabelText('Avec qui ai-je du mal à faire preuve de patience ou d\'attention ?')).toBeInTheDocument();
  });

  it('saves the answers on the phone as they are typed', async () => {
    render(<Jour numero={2} />);
    await userEvent.type(screen.getByLabelText('Pourquoi Pierre est-il surpris lorsque Jésus lui lave les pieds ?'), 'Donner en secret');
    await userEvent.click(screen.getByRole('checkbox', { name: 'J\'ai lu le passage' }));
    expect(screen.getByRole('status')).toHaveTextContent('Enregistré sur ce téléphone ✓');
    const stocke = JSON.parse(localStorage.getItem('kwg-carnet-v1'));
    expect(stocke.reponses['2']).toEqual({ comprendre: 'Donner en secret', lu: true });

    // The answers are still there after a reload.
    rechargerCarnet();
    render(<Jour numero={2} />);
    expect(screen.getAllByLabelText('Pourquoi Pierre est-il surpris lorsque Jésus lui lave les pieds ?').at(-1)).toHaveValue('Donner en secret');
  });

  it('finishes a day and lets it be reopened', async () => {
    render(<Jour numero={3} />);
    const bouton = screen.getByRole('button', { name: 'Terminer ma journée' });
    await userEvent.click(bouton);
    expect(bouton).toHaveTextContent('Journée terminée ✓');
    expect(JSON.parse(localStorage.getItem('kwg-carnet-v1')).faits).toEqual([3]);
    await userEvent.click(bouton);
    expect(bouton).toHaveTextContent('Terminer ma journée');
    expect(JSON.parse(localStorage.getItem('kwg-carnet-v1')).faits).toEqual([]);
  });

  it('links to the previous and next days, within the 31 days', () => {
    render(<Jour numero={31} />);
    expect(screen.getByRole('link', { name: 'Jour 30' })).toHaveAttribute('href', '#/jour/30');
    expect(screen.queryByRole('link', { name: 'Jour 32' })).not.toBeInTheDocument();
  });
});

describe('whole app', () => {
  it('counts the finished days on the home page', async () => {
    window.location.hash = '#/jour/1';
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Terminer ma journée' }));
    await act(async () => {
      window.location.hash = '#/';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('img', { name: '1 jour terminé sur 31' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    expect(within(nav).getByRole('link', { name: 'Accueil' })).toHaveAttribute('aria-current', 'page');
  });

  it('keeps the Programme tab active on a day sheet', () => {
    window.location.hash = '#/jour/5';
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    expect(within(nav).getByRole('link', { name: 'Programme' })).toHaveAttribute('aria-current', 'page');
  });
});
