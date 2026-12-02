// Review questions, from Kisha's updated programme.

export const QUESTIONS_INITIAL = [
  { id: 'relation', texte: 'Comment décrirais-je ma relation avec Dieu ?' },
  { id: 'bible', texte: 'Quelle place la Bible occupe-t-elle dans mes journées ?' },
  { id: 'freine', texte: 'Qu\'est-ce qui me freine ?' },
  { id: 'coeur', texte: 'Qu\'est-ce que je porte sur le cœur ?' },
  { id: 'changer', texte: 'Qu\'aimerais-je changer ou laisser Dieu transformer en moi ?' },
  { id: 'decouvrir', texte: 'Qu\'aimerais-je découvrir sur lui ?' },
];

// Three personal goals, each with a small first step, written before day 1
// and read again in the final review.
export const OBJECTIFS = [
  { id: 'objectif1', pas: 'pas1', titre: 'Mon premier objectif' },
  { id: 'objectif2', pas: 'pas2', titre: 'Mon deuxième objectif' },
  { id: 'objectif3', pas: 'pas3', titre: 'Mon troisième objectif' },
];

const QUESTIONS_OBJECTIFS = OBJECTIFS.flatMap((o) => [
  { id: o.id, texte: o.titre },
  { id: o.pas, texte: 'Un petit pas pour y arriver' },
]);

const PRIERE_DEPART = { id: 'priere', texte: 'Ma prière pour commencer' };

export const QUESTIONS_SEMAINE = [
  { id: 'dieu', texte: 'Qu\'ai-je découvert sur Dieu ?' },
  { id: 'moi', texte: 'Qu\'ai-je découvert sur moi-même ?' },
  { id: 'action', texte: 'Qu\'ai-je mis en pratique ?' },
  { id: 'difficile', texte: 'Quelles difficultés ai-je rencontrées ?' },
  { id: 'travailler', texte: 'Sur quoi aimerais-je travailler la semaine prochaine ?' },
  { id: 'engagement', texte: 'Quel engagement concret puis-je prendre ?' },
];

// The final review first shows the three goals written at the start, then these.
export const QUESTIONS_FINAL = [
  { id: 'changements', texte: 'Qu\'est-ce qui a changé ?' },
  { id: 'voir-dieu', texte: 'Comment est-ce que je vois Dieu aujourd\'hui ?' },
  { id: 'habitudes', texte: 'Quelles habitudes m\'ont aidé ?' },
  { id: 'difficultes', texte: 'Quelles difficultés restent présentes ?' },
  { id: 'engagement1', texte: 'Mon premier engagement pour janvier' },
  { id: 'engagement2', texte: 'Mon deuxième engagement pour janvier' },
  { id: 'consecration', texte: 'Ma prière pour la suite' },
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
  if (id === 'initial') return [...QUESTIONS_INITIAL, ...QUESTIONS_OBJECTIFS, PRIERE_DEPART];
  if (id === 'final') return QUESTIONS_FINAL;
  return QUESTIONS_SEMAINE;
}
