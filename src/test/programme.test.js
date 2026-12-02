import { describe, expect, it } from 'vitest';
import { JOURS_PROGRAMME } from '../data/programme.js';
import { dateLongue, jourDuProgramme } from '../lib/dates.js';
import { lireRoute } from '../lib/route.js';

describe('programme', () => {
  it('has 31 days, numbered 1 to 31', () => {
    expect(JOURS_PROGRAMME).toHaveLength(31);
    expect(JOURS_PROGRAMME.map((j) => j.numero)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
  });

  it('gives each day the pillar of its weekday', () => {
    // 1 December 2026 is a Tuesday: Love Like Jesus.
    expect(JOURS_PROGRAMME[0].pilier.name).toBe('Love Like Jesus');
    expect(JOURS_PROGRAMME[1].pilier.name).toBe('A Heart to Serve');
    // 6 December is a Sunday: Knowing God's Heart, with the weekly review.
    expect(JOURS_PROGRAMME[5].pilier.name).toBe('Knowing God\'s Heart');
    expect(JOURS_PROGRAMME[5].bilan).toBe('semaine');
    expect(JOURS_PROGRAMME[30].bilan).toBe('final');
  });

  it('marks the optional time apart on days 4, 11, 18, 25 and 31', () => {
    expect(JOURS_PROGRAMME.filter((j) => j.jeune).map((j) => j.numero)).toEqual([4, 11, 18, 25, 31]);
  });

  it('keeps the answer keys of day 1 written before the update', () => {
    expect(JOURS_PROGRAMME[0].questions.map((q) => q.id)).toEqual(['caracteristiques', 'comprendre2', 'difficiles']);
  });
});

describe('dates', () => {
  it('picks the day of the programme, without locking anyone out', () => {
    expect(jourDuProgramme(new Date(2026, 11, 2, 9))).toBe(2);
    expect(jourDuProgramme(new Date(2026, 10, 20))).toBe(1);
    expect(jourDuProgramme(new Date(2027, 0, 5))).toBe(31);
  });

  it('writes the date in French', () => {
    expect(dateLongue(new Date(2026, 11, 1))).toBe('mardi 1er décembre');
    expect(dateLongue(new Date(2026, 11, 25))).toBe('vendredi 25 décembre');
  });
});

describe('route', () => {
  it('reads the hash', () => {
    expect(lireRoute('')).toBe('accueil');
    expect(lireRoute('#/')).toBe('accueil');
    expect(lireRoute('#/programme')).toBe('programme');
    expect(lireRoute('#/jour/3')).toBe('jour/3');
  });
});

describe('French typography', () => {
  it('keeps question marks and quotes with their word', async () => {
    const { typo } = await import('../lib/typo.js');
    expect(typo('Que retiens-tu de ce passage ?')).toBe('Que retiens-tu de ce passage ?');
    expect(typo('« Amen »')).toBe('« Amen »');
    expect(typo('Déjà ?')).toBe('Déjà ?');
  });
});
