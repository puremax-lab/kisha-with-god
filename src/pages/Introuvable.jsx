/** Shown for an address that matches no page. */
export default function Introuvable() {
  return (
    <section className="introuvable">
      <h1 className="titre-page">Page introuvable</h1>
      <p className="discret">Cette page n'existe pas, ou plus.</p>
      <a href="#/" className="lien">Retour à l'accueil</a>
    </section>
  );
}
