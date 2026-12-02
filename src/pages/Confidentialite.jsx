import { CONTACT_EMAIL } from '../config.js';

// Privacy policy, with the contact and retention chosen by the site owner.
export default function Confidentialite() {
  return (
    <article className="texte-long">
      <h1 className="titre-page">Confidentialité</h1>

      <h2>Qui est responsable de tes données ?</h2>
      <p>Kisha with God (Kisha), joignable à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

      <h2>Ce qui est conservé</h2>
      <ul>
        <li>Ton adresse e-mail et ton mot de passe (chiffré), pour ton espace.</li>
        <li>Tes réponses aux fiches, ton journal, tes habitudes et tes bilans.</li>
      </ul>
      <p>
        Ces écrits peuvent révéler tes convictions religieuses : ce sont des données sensibles. Elles ne sont conservées
        que si tu crées un espace et que tu donnes ton accord explicite, que tu peux retirer à tout moment en supprimant ton espace.
      </p>

      <h2>Pourquoi</h2>
      <p>Uniquement pour que tu retrouves ce que tu as écrit, sur tous tes appareils. Rien n'est vendu, partagé ni utilisé pour de la publicité.</p>

      <h2>Qui peut les lire</h2>
      <p>
        Toi seul·e. Chaque espace est protégé dans la base de données : un compte ne peut jamais lire ni modifier
        celui d'un autre. L'administratrice du programme ne voit pas les réponses ni les journaux.
      </p>

      <h2>Où elles sont</h2>
      <p>
        Chez Supabase, dans l'Union européenne (Francfort). Sans compte, tu peux lire le programme, et rien de
        personnel n'est gardé. Le site n'utilise ni cookies publicitaires ni outils de mesure d'audience.
      </p>

      <h2>Combien de temps</h2>
      <p>Tant que ton espace existe. Tu peux le supprimer à tout moment depuis «&nbsp;Mon profil&nbsp;» : tout ce que tu as écrit est alors effacé.</p>

      <h2>Tes droits</h2>
      <p>
        Depuis «&nbsp;Mon profil&nbsp;», tu peux exporter toutes tes données et supprimer ton espace : tout est alors effacé.
        Pour toute autre demande : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
      <p><a href="#/profil" className="lien">Retour à mon profil</a></p>
    </article>
  );
}
