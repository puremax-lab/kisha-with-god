import InvitationCompte from '../components/InvitationCompte.jsx';

// What each personal tab offers, told to a visitor before they create a space.
const SECTIONS = {
  journal: {
    titre: 'Mon journal',
    intro: 'Un carnet de prière rien qu\'à toi : tes prières, tes gratitudes, ce que Dieu te montre. Tes fiches du jour s\'y rangent aussi, et tu peux tout retrouver par mot-clé.',
  },
  habitudes: {
    titre: 'Mes habitudes',
    intro: 'Coche chaque jour tes petites habitudes avec Dieu : prier, lire la Bible, découvrir un mot biblique, écrire. Tu vois ta semaine et ton mois se remplir, sans pression.',
  },
  bilan: {
    titre: 'Mon bilan',
    intro: 'Un bilan de départ, un point chaque semaine et un bilan final le 31 décembre, où tu relis ce que tu écrivais le 1er décembre pour voir le chemin parcouru.',
  },
};

/** A personal tab, as seen by a visitor without a space. */
export default function PageInvitation({ section }) {
  const { titre, intro } = SECTIONS[section];
  return (
    <>
      <h1 className="titre-page">{titre}</h1>
      <p className="intro-invitation">{intro}</p>
      <InvitationCompte retour={section} />
    </>
  );
}
