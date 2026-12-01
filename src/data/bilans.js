// Review questions, from page 8 of the brief.

export const QUESTIONS_INITIAL = [
  { id: 'relation', texte: 'Comment décrirais-je ma relation avec Dieu ?' },
  { id: 'freine', texte: 'Qu\'est-ce qui me freine ?' },
  { id: 'coeur', texte: 'Que porte mon cœur ?' },
  { id: 'eloignent', texte: 'Quelles habitudes m\'éloignent de Dieu ?' },
  { id: 'changer', texte: 'Qu\'ai-je envie de changer ?' },
  { id: 'abandonner', texte: 'Que dois-je lui abandonner ?' },
  { id: 'attentes', texte: 'Quelles sont mes attentes ?' },
];

export const QUESTIONS_SEMAINE = [
  { id: 'appris', texte: 'Qu\'ai-je appris ?' },
  { id: 'action', texte: 'Quelle action ai-je posée ?' },
  { id: 'difficile', texte: 'Qu\'est-ce qui a été difficile ?' },
  { id: 'travailler', texte: 'Sur quoi travailler ?' },
  { id: 'priere', texte: 'Ma prière pour la suite' },
];

// The final review asks the initial questions again (to compare side by
// side), then these.
export const QUESTIONS_FINAL = [
  { id: 'changements', texte: 'Quels changements concrets ai-je vécus ?' },
  { id: 'difficultes', texte: 'Quelles difficultés restent ?' },
  { id: 'engagement1', texte: 'Mon premier engagement pour 2027' },
  { id: 'engagement2', texte: 'Mon deuxième engagement pour 2027' },
  { id: 'engagement3', texte: 'Mon troisième engagement pour 2027' },
  { id: 'consecration', texte: 'Ma prière de consécration' },
];

/** The reviews, in order: the starting point, four Sundays and the 31st. */
export const BILANS = [
  { id: 'initial', titre: 'Mon point de départ', jour: null },
  { id: 'semaine-1', titre: 'Bilan de la semaine 1', jour: 6 },
  { id: 'semaine-2', titre: 'Bilan de la semaine 2', jour: 13 },
  { id: 'semaine-3', titre: 'Bilan de la semaine 3', jour: 20 },
  { id: 'semaine-4', titre: 'Bilan de la semaine 4', jour: 27 },
  { id: 'final', titre: 'Bilan final', jour: 31 },
];

export function questionsDuBilan(id) {
  if (id === 'initial') return QUESTIONS_INITIAL;
  if (id === 'final') return QUESTIONS_FINAL;
  return QUESTIONS_SEMAINE;
}
