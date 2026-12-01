import { useEffect, useState } from 'react';

/**
 * Tiny hash router: "#/programme" -> "programme". Hash URLs work on GitHub
 * Pages without any server rule, and the back button keeps working.
 */
export function lireRoute(hash = window.location.hash) {
  const chemin = hash.replace(/^#\/?/, '');
  return chemin === '' ? 'accueil' : chemin;
}

export function useRoute() {
  const [route, setRoute] = useState(() => lireRoute());
  useEffect(() => {
    const suivre = () => {
      setRoute(lireRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);
  return route;
}
