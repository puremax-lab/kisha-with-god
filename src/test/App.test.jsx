import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import App from '../App.jsx';
import Accueil from '../pages/Accueil.jsx';

describe('home page', () => {
  it('suggests the day that matches the date', () => {
    render(<Accueil aujourdhui={new Date(2026, 11, 2, 10)} />);
    const carte = screen.getByRole('heading', { name: 'A Heart to Serve' }).closest('section');
    expect(within(carte).getByText('Aujourd\'hui · mercredi 2 décembre')).toBeInTheDocument();
    expect(within(carte).getByText('Servir dans le secret · Matthieu 6:1-4')).toBeInTheDocument();
    expect(within(carte).getByRole('link', { name: /Commencer mon parcours/ })).toHaveAttribute('href', '#/jour/2');
  });

  it('shows the progress', () => {
    render(<Accueil aujourdhui={new Date(2026, 11, 3)} faits={1} />);
    expect(screen.getByRole('img', { name: '1 jour terminé sur 31' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Continuer mon parcours/ })).toBeInTheDocument();
  });
});

describe('frame', () => {
  it('shows the name, the five tabs and the Instagram link', () => {
    window.location.hash = '';
    render(<App />);
    expect(screen.getByRole('link', { name: 'Kisha with God, accueil' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Α to Ω 31 days of transformation with God');
    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    const onglets = within(nav).getAllByRole('link').map((a) => a.textContent);
    expect(onglets).toEqual(['Accueil', 'Programme', 'Journal', 'Habitudes', 'Bilan']);
    expect(within(nav).getByRole('link', { name: 'Accueil' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Kisha with God' })).toHaveAttribute('href', 'https://www.instagram.com/kishawithgod/');
  });
});
