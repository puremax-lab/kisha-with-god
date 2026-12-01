/** Placeholder for the tabs that come in the next steps. */
export default function Bientot({ titre }) {
  return (
    <section className="bientot">
      <h1 className="titre-page">{titre}</h1>
      <p className="discret">Cette partie arrive très bientôt.</p>
      <a href="#/" className="lien">Retour à l'accueil</a>
    </section>
  );
}
