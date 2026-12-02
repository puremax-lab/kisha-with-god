import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Felicitation from '../components/Felicitation.jsx';
import Accueil from '../pages/Accueil.jsx';
import BilanForm from '../pages/BilanForm.jsx';
import EntreeJournal from '../pages/EntreeJournal.jsx';
import Habitudes from '../pages/Habitudes.jsx';
import Jour from '../pages/Jour.jsx';
import { messageDuJour } from '../data/encouragements.js';
import { basculerFait, rechargerCarnet } from '../lib/carnet.js';

const fenetre = () => screen.getByRole('dialog');

beforeEach(() => {
  localStorage.clear();
  rechargerCarnet();
  window.location.hash = '';
});

describe('encouragement pop-ups', () => {
  it('has a message for each of the 31 days, the last one closing the programme', () => {
    for (let n = 1; n <= 31; n += 1) expect(messageDuJour(n, n).titre).toBeTruthy();
    expect(messageDuJour(30, 30).bouton).toBe('À demain');
    expect(messageDuJour(31, 31).bouton).toBe('Amen');
  });

  it('congratulates when a day is finished, with the progress, then closes', async () => {
    basculerFait(1);
    render(<><Jour numero={2} /><Felicitation /></>);
    await userEvent.click(screen.getByRole('button', { name: 'Terminer ma journée' }));
    expect(within(fenetre()).getByRole('heading', { name: 'Un jour de plus avec Lui.' })).toBeInTheDocument();
    expect(fenetre()).toHaveTextContent('Day 02 · completed');
    expect(fenetre()).toHaveTextContent('Hébreux 6:10');
    expect(fenetre()).toHaveTextContent('2 jours sur 31');
    await userEvent.click(screen.getByRole('button', { name: 'À demain' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Reopening the day says nothing.
    await userEvent.click(screen.getByRole('button', { name: 'Journée terminée ✓' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('encourages after a new journal page, not after an empty one', async () => {
    render(<><EntreeJournal aujourdhui={new Date(2026, 11, 2)} /><Felicitation /></>);
    await userEvent.click(screen.getByRole('link', { name: 'Enregistrer et revenir au journal' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Ce que je porte sur mon cœur'), 'Merci');
    await userEvent.click(screen.getByRole('link', { name: 'Enregistrer et revenir au journal' }));
    expect(fenetre()).toHaveTextContent('Journal');
  });

  it('congratulates a review once, and all the habits of the day once', async () => {
    render(<><BilanForm id="initial" /><Felicitation /></>);
    await userEvent.type(screen.getAllByRole('textbox')[0], 'Proche');
    await userEvent.click(screen.getByRole('link', { name: 'Enregistrer et revenir au bilan' }));
    expect(fenetre()).toHaveTextContent('Le voyage commence.');
    await userEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    await userEvent.click(screen.getByRole('link', { name: 'Enregistrer et revenir au bilan' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('congratulates when every habit of the day is ticked', async () => {
    render(<><Habitudes aujourdhui={new Date(2026, 11, 2)} /><Felicitation /></>);
    const cases = screen.getAllByRole('checkbox');
    for (const c of cases.slice(0, -1)) await userEvent.click(c);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(cases.at(-1));
    expect(fenetre()).toHaveTextContent('Tout est coché pour aujourd\'hui.');
  });

  it('reminds once a day, during the programme, when today is not finished', async () => {
    const jour = new Date(2026, 11, 5);
    const { unmount } = render(<><Accueil rappel aujourdhui={jour} /><Felicitation /></>);
    expect(within(fenetre()).getByRole('link', { name: 'Ouvrir le jour 5' })).toHaveAttribute('href', '#/jour/5');
    await userEvent.click(screen.getByRole('button', { name: 'Plus tard' }));
    unmount();

    render(<><Accueil rappel aujourdhui={jour} /><Felicitation /></>);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not remind outside December or when the day is done', () => {
    render(<><Accueil rappel aujourdhui={new Date(2027, 0, 3)} /><Felicitation /></>);
    render(<><Accueil rappel={false} aujourdhui={new Date(2026, 11, 6)} /><Felicitation /></>);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
