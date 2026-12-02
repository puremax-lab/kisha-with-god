// Short messages shown in a pop-up after the participant does something:
// finishing a day, writing in the journal, a review, all habits of the day.
// Each one points to a verse (reference only, to read in the Bible).

/** One message per day of the programme: [title, text, reference]. */
const JOURS = [
  ['Aimer, c\'est agir.', 'Aujourd\'hui, tu as choisi d\'aimer autrement qu\'en paroles. C\'est comme ça que tout commence.', '1 Jean 3:18'],
  ['Un jour de plus avec Lui.', 'Ne sous-estime pas les petits gestes d\'amour que tu poses au quotidien. Même lorsque personne ne les remarque, Dieu voit ton cœur.', 'Hébreux 6:10'],
  ['Sa Parole éclaire ta route.', 'Lire, c\'est bien. La vivre, c\'est là que la Parole prend racine. Tu es sur le bon chemin.', 'Psaume 119:105'],
  ['Tu n\'as pas reçu un esprit de peur.', 'Oser parler de Jésus demande du courage. Même un petit pas compte, et Dieu marche avec toi.', '2 Timothée 1:7'],
  ['Ne te lasse pas de faire le bien.', 'Ouvrir les yeux sur les besoins des autres, c\'est déjà regarder comme Jésus regarde.', 'Galates 6:9'],
  ['Il court vers toi.', 'Quel que soit le chemin parcouru, le Père t\'attend les bras ouverts. Repose-toi dans cet amour.', 'Luc 15:20'],
  ['Arrête-toi, et sache qu\'Il est Dieu.', 'Faire de la place pour Lui dans une semaine chargée, c\'est choisir la meilleure part.', 'Psaume 46:11'],
  ['Tu es Son enfant.', 'Ton identité ne dépend pas du regard des autres. Elle est déjà écrite dans l\'amour du Père.', '1 Jean 3:1'],
  ['Ce que tu as reçu, tu peux le donner.', 'Tes dons ne sont pas petits. Mis au service des autres, ils deviennent une bénédiction.', '1 Pierre 4:10'],
  ['À l\'abri sous Ses ailes.', 'Comme Ruth, tu avances avec fidélité, parfois sans tout voir. Dieu prend soin de ceux qui se confient en Lui.', 'Ruth 2:12'],
  ['Ton Père voit dans le secret.', 'Ce que tu as mis de côté aujourd\'hui pour Lui ne passe pas inaperçu. Il voit, et Il répond.', 'Matthieu 6:6'],
  ['Prompt à écouter.', 'Écouter avant de répondre, c\'est laisser de la place à l\'autre et à Dieu. Une vraie force.', 'Jacques 1:19'],
  ['Décharge-toi sur Lui.', 'Tes inquiétudes ne sont pas trop lourdes pour Dieu. Il prend soin de toi, aujourd\'hui encore.', '1 Pierre 5:7'],
  ['Fidèle dans les petites choses.', 'Chaque petit choix sage compte. Dieu honore la fidélité, même dans ce qui semble ordinaire.', 'Luc 16:10'],
  ['Tout est complet en Lui.', 'Tu n\'as pas besoin d\'attendre demain pour vivre pleinement. En Christ, tu as déjà l\'essentiel.', 'Colossiens 2:10'],
  ['Viens te reposer.', 'Servir ne veut pas dire tout porter sur tes épaules. Jésus t\'invite aussi à déposer ta fatigue.', 'Matthieu 11:28'],
  ['Tout est grâce.', 'Tu n\'as rien à prouver pour que Dieu t\'aime. Reçois ce cadeau, simplement.', 'Éphésiens 2:8'],
  ['Une parole peut tout changer.', 'L\'encouragement que tu as donné aujourd\'hui a peut-être porté quelqu\'un plus loin que tu ne le crois.', '1 Thessaloniciens 5:11'],
  ['Accueillir comme Il nous accueille.', 'Faire une place aux autres, c\'est refléter l\'accueil que Christ t\'a offert.', 'Romains 15:7'],
  ['Il est avec toi.', 'Dans les jours plus lourds, Dieu ne te laisse pas. Il est proche et Il te tient.', 'Ésaïe 41:10'],
  ['Remets-Lui tes projets.', 'Passer de l\'idée à l\'action avec Dieu, c\'est avancer avec confiance, pas à pas.', 'Proverbes 16:3'],
  ['Pardonner, c\'est se libérer.', 'Pardonner ne veut pas dire que le mal n\'a pas compté. C\'est choisir de le déposer entre Ses mains.', 'Colossiens 3:13'],
  ['Dieu aime celui qui donne avec joie.', 'Ce que tu as donné aujourd\'hui, même petit, a de la valeur à Ses yeux.', '2 Corinthiens 9:7'],
  ['Une grande joie pour tout le peuple.', 'Demain, c\'est Noël. Prends le temps de t\'émerveiller : un Sauveur nous est né.', 'Luc 2:10-11'],
  ['Joyeux Noël !', 'La Parole a été faite chair et a habité parmi nous. Que Sa présence remplisse ta maison aujourd\'hui.', 'Jean 1:14'],
  ['Que ton oui soit oui.', 'Tenir parole, même dans les petites choses, c\'est refléter la fidélité de Dieu.', 'Matthieu 5:37'],
  ['Ses bontés se renouvellent chaque matin.', 'Regarde en arrière : Il a été fidèle. Il le sera encore demain.', 'Lamentations 3:22-23'],
  ['Cherche d\'abord Son royaume.', 'Préparer la suite avec Dieu, c\'est Lui laisser la première place dans tes projets.', 'Matthieu 6:33'],
  ['Demeure en Lui.', 'Le fruit ne se force pas : il pousse quand on reste attaché à la vigne. Continue de demeurer en Lui.', 'Jean 15:5'],
  ['Raconte ce qu\'Il a fait.', 'Ton histoire avec Dieu peut encourager quelqu\'un. Ce mois-ci en fait désormais partie.', 'Marc 5:19'],
  ['Le premier et le dernier.', 'Trente et un jours avec Lui. Ce n\'est pas une fin, c\'est un début : Celui qui a commencé en toi cette bonne œuvre la mènera à son terme. Continue de marcher avec Lui en 2027.', 'Apocalypse 22:13'],
];

/** The pop-up after finishing a day (`faits`: days finished, this one included). */
export function messageDuJour(numero, faits) {
  const [titre, texte, reference] = JOURS[numero - 1];
  const dernier = numero === 31;
  return {
    surtitre: `Day ${String(numero).padStart(2, '0')} · completed`,
    titre, texte, reference,
    progression: faits,
    bouton: dernier ? 'Amen' : 'À demain',
  };
}

const JOURNAL = [
  ['Ton cœur est entendu.', 'Ce que tu as confié ici, Dieu le connaît déjà, et Il l\'accueille avec tendresse.', 'Psaume 62:9'],
  ['Merci d\'avoir pris ce temps.', 'Écrire, c\'est déjà prier un peu. Chaque page garde une trace de ta marche avec Lui.', 'Psaume 139:23'],
  ['Il se souvient de toi.', 'Rien de ce que tu vis n\'est oublié de Dieu. Il est attentif à chaque détail de ta vie.', 'Ésaïe 49:16'],
  ['Approche-toi de Lui.', 'En t\'approchant de Dieu, tu découvres qu\'Il était déjà tout proche.', 'Jacques 4:8'],
  ['Une page de plus.', 'Plus tard, tu reliras ces mots et tu verras tout le chemin parcouru avec Lui.', 'Psaume 77:12'],
  ['Repose-toi en Lui.', 'Tu as déposé ce que tu portais. Laisse maintenant Sa paix garder ton cœur.', 'Philippiens 4:7'],
];

/** The pop-up after a new journal page (`nombre`: pages written so far). */
export function messageDuJournal(nombre) {
  const [titre, texte, reference] = JOURNAL[(Math.max(nombre, 1) - 1) % JOURNAL.length];
  return { surtitre: 'Journal', titre, texte, reference, bouton: 'Merci' };
}

const BILANS = {
  initial: ['Le voyage commence.', 'Tu sais d\'où tu pars : c\'est un beau premier pas. Dieu se réjouit de faire ce chemin avec toi.', 'Philippiens 1:6'],
  semaine: ['Une semaine de plus avec Lui.', 'Prendre le temps de regarder en arrière, c\'est voir Sa main dans ton quotidien.', 'Psaume 103:2'],
  final: ['Quel chemin parcouru !', 'Merci d\'avoir marché ces 31 jours avec Lui. Garde ces engagements près de ton cœur.', 'Romains 12:1'],
};

/** The pop-up after a review: the start, a Sunday review or the final one. */
export function messageDuBilan(id) {
  const [titre, texte, reference] = BILANS[id] || BILANS.semaine;
  return { surtitre: 'Bilan', titre, texte, reference, bouton: 'Continuer' };
}

export const HABITUDES_DU_JOUR = {
  surtitre: 'Habitudes',
  titre: 'Tout est coché pour aujourd\'hui.',
  texte: 'Ce ne sont pas des cases à remplir : ce sont des moments passés avec Lui. Bravo pour ta fidélité.',
  reference: '1 Corinthiens 15:58',
  bouton: 'Merci',
};

export const BIENVENUE = {
  surtitre: 'Bienvenue',
  titre: 'Ton espace est prêt.',
  texte: 'Tes réponses, ton journal et tes habitudes sont maintenant gardés rien que pour toi. Avance à ton rythme : aucune pression, juste un moment avec Dieu chaque jour.',
  reference: 'Jérémie 29:13',
  bouton: 'Commencer',
};

/** Reminder when the app is opened and today's day is not finished yet. */
export function rappelDuJour(numero) {
  return {
    surtitre: `Day ${String(numero).padStart(2, '0')}`,
    titre: 'Ton moment avec Dieu t\'attend.',
    texte: 'Tu n\'as pas encore terminé ta journée. Même quelques minutes suffisent : Il est là.',
    reference: 'Psaume 5:4',
    bouton: `Ouvrir le jour ${numero}`,
    lien: `#/jour/${numero}`,
    secondaire: 'Plus tard',
  };
}
