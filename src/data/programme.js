// Starter content for the December 2026 programme, taken from the
// provisional annex of Kisha's brief. Kisha will rewrite and complete each
// day from her admin space (step 5); until then the site reads this file.

export const PROGRAMME = {
  // Full name of the concept: "Α to Ω — 31 days of transformation with God".
  nom: 'Α to Ω',
  title: '31 days of transformation with God',
  verse: 'Romains 12:2',
  year: 2026,
  month: 11, // December (JavaScript months start at 0)
};

// One pillar per weekday. Index = Date.getDay() (0 = Sunday).
export const PILIERS = [
  { name: 'Grateful Heart', fr: 'cultiver la reconnaissance' },
  { name: 'Renew Your Mind', fr: 'renouveler ses pensées' },
  { name: 'Love Like Jesus', fr: 'aimer concrètement' },
  { name: 'A Heart to Serve', fr: 'servir' },
  { name: 'Deeper in the Word', fr: 'étudier la Bible' },
  { name: 'Beyond My Comfort Zone', fr: 'sortir de ses habitudes' },
  { name: 'Faith in Action', fr: 'vivre sa foi dans ses relations' },
];

// Weekly reviews happen on these days, the final review on the 31st.
export const JOURS_BILAN = [6, 13, 20, 27];
export const JOUR_BILAN_FINAL = 31;

const JOURS = [
  ['Examiner son cœur', '1 Corinthiens 13:4-7', 'Identifier trois comportements et choisir une action différente.'],
  ['Servir dans le secret', 'Matthieu 6:1-4', 'Rendre un service discret ; noter son intention.'],
  ['Redécouvrir la Parole', '2 Timothée 3:16-17', 'Lire un passage, relever contexte, message et application.'],
  ['Prier autrement', 'Psaume 100', 'Consacrer 30 minutes à la louange sans demande personnelle.'],
  ['Être une bénédiction', 'Hébreux 13:16', 'Poser un acte de générosité, même gratuit.'],
  ['Se souvenir', 'Psaume 103:2', 'Écrire dix sujets de gratitude de cette année.'],
  ['Renouveler ses pensées', 'Romains 12:2', 'Écrire trois pensées récurrentes et les confronter à des versets.'],
  ['Aimer au-delà des préférences', 'Matthieu 5:44', 'Prier pour une personne difficile à apprécier ; choisir une attitude respectueuse.'],
  ['Examiner ses motivations', 'Colossiens 3:23', 'Lister ses services et leurs motivations ; en réaliser un sans rechercher de reconnaissance.'],
  ['Comprendre avant d\'appliquer', 'Actes 17:11', 'Étudier le contexte d\'un verset souvent entendu.'],
  ['Oser parler de sa foi', 'Romains 1:16', 'Partager un encouragement biblique avec une personne réceptive.'],
  ['Apprendre à écouter', 'Jacques 1:19', 'Écouter quelqu\'un sans interrompre ni regarder son téléphone.'],
  ['Reconnaître les petites choses', '1 Thessaloniciens 5:18', 'Noter cinq moments de gratitude de la semaine.'],
  ['Nourrir son intelligence', 'Proverbes 18:15', 'Étudier un sujet de foi mal connu ; résumer trois découvertes.'],
  ['Choisir le pardon', 'Éphésiens 4:31-32', 'Écrire une blessure et une étape possible vers le pardon, sans obligation de renouer.'],
  ['Mettre ses dons au service', '1 Pierre 4:10', 'Utiliser un talent pour aider quelqu\'un.'],
  ['Garder la Parole', 'Psaume 119:11', 'Mémoriser un verset et le réciter à trois moments.'],
  ['Renoncer à une distraction', 'Hébreux 12:1-2', 'Remplacer un créneau de distraction par un temps avec Dieu.'],
  ['Aimer par ses actions', '1 Jean 3:18', 'Inclure ou valoriser une personne dans une rencontre.'],
  ['Remercier dans les difficultés', 'Habacuc 3:17-18', 'Écrire un sujet de gratitude sans nier la difficulté vécue.'],
  ['Discerner ses influences', 'Philippiens 4:8', 'Examiner ses contenus habituels et modifier une habitude de consommation.'],
  ['Grandir dans l\'humilité', 'Philippiens 2:3-4', 'Reconnaître un tort et présenter des excuses si c\'est approprié et sûr.'],
  ['Servir sans retour', 'Marc 10:45', 'Accomplir une tâche qui soulage quelqu\'un.'],
  ['Redécouvrir la naissance de Jésus', 'Luc 2:1-20', 'Lire le récit et relever trois enseignements sur Jésus.'],
  ['Faire de la place à Jésus', 'Luc 9:23', 'Réserver un moment de consécration et écrire un engagement.'],
  ['Encourager intentionnellement', '1 Thessaloniciens 5:11', 'Envoyer trois messages d\'encouragement personnalisés.'],
  ['Se souvenir de sa fidélité', 'Lamentations 3:22-23', 'Écrire un témoignage personnel de l\'année.'],
  ['Repenser ses priorités', 'Matthieu 6:33', 'Lister ses objectifs 2027 et réordonner trois priorités.'],
  ['Examiner les fruits', 'Galates 5:22-23', 'Identifier un fruit à cultiver et une action associée.'],
  ['Se rendre disponible', 'Ésaïe 6:8', 'Lister ses talents et choisir un engagement de service réaliste.'],
  ['Consacrer la nouvelle année', 'Romains 12:1', 'Comparer ses bilans, choisir trois habitudes et écrire une prière.'],
];

// Same questions for every day until Kisha writes her own in the admin space.
const QUESTIONS_PAR_DEFAUT = [
  { id: 'comprendre', etape: 'comprendre', texte: 'Que retiens-tu de ce passage ?' },
  { id: 'examiner', etape: 'examiner', texte: 'Qu\'est-ce que ce passage dit de ta vie aujourd\'hui ?' },
];
const PRIERE_PAR_DEFAUT = 'Confie à Dieu ce que tu as découvert aujourd\'hui, et demande-lui de t\'aider à le vivre.';
const SOIR = 'Ai-je agi différemment ? Qu\'est-ce qui a été difficile ? Qu\'ai-je appris ?';

// Day 1 is the complete example given in the brief (page 5).
const JOUR_1 = {
  questions: [
    { id: 'caracteristiques', etape: 'comprendre', texte: 'Relève les caractéristiques de l\'amour dans ces passages.' },
    { id: 'difficiles', etape: 'examiner', texte: 'Lesquelles sont difficiles à manifester pour toi, et dans quelles relations ?' },
    { id: 'actuel', etape: 'examiner', texte: 'Mon comportement actuel :' },
    { id: 'parole', etape: 'examiner', texte: 'Ce que la Parole enseigne :' },
    { id: 'autrement', etape: 'examiner', texte: 'Ce que je peux faire autrement :' },
  ],
  passage: '1 Corinthiens 13:4-7 ; Galates 5:22-23',
  action: 'Choisis une action à pratiquer aujourd\'hui, dans une de ces relations.',
  priere: 'Prie à ce sujet : demande à Dieu de t\'apprendre à aimer comme lui.',
};

/** The 31 days, each with its date, its weekday pillar and its questions. */
export const JOURS_PROGRAMME = JOURS.map(([titre, passage, action], i) => {
  const numero = i + 1;
  const date = new Date(PROGRAMME.year, PROGRAMME.month, numero);
  return {
    numero,
    date,
    titre,
    passage,
    action,
    questions: QUESTIONS_PAR_DEFAUT,
    priere: PRIERE_PAR_DEFAUT,
    soir: SOIR,
    ...(numero === 1 ? JOUR_1 : {}),
    pilier: PILIERS[date.getDay()],
    bilan: JOURS_BILAN.includes(numero) ? 'semaine' : numero === JOUR_BILAN_FINAL ? 'final' : null,
  };
});

/** Weeks shown as tabs on the Programme page (the programme starts on a Tuesday). */
export const SEMAINES = [
  { debut: 1, fin: 6 },
  { debut: 7, fin: 13 },
  { debut: 14, fin: 20 },
  { debut: 21, fin: 27 },
  { debut: 28, fin: 31 },
];
