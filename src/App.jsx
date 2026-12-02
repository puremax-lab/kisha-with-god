import Cadre from './components/Cadre.jsx';
import Accueil from './pages/Accueil.jsx';
import Admin from './pages/Admin.jsx';
import AdminJour from './pages/AdminJour.jsx';
import Bientot from './pages/Bientot.jsx';
import Bilan from './pages/Bilan.jsx';
import Confidentialite from './pages/Confidentialite.jsx';
import Profil from './pages/Profil.jsx';
import BilanForm from './pages/BilanForm.jsx';
import EntreeJournal from './pages/EntreeJournal.jsx';
import Habitudes from './pages/Habitudes.jsx';
import Journal from './pages/Journal.jsx';
import Jour from './pages/Jour.jsx';
import Programme from './pages/Programme.jsx';
import { bilanCommence, useCarnet } from './lib/carnet.js';
import { useRoute } from './lib/route.js';

/** Which page to show for a route, and which tab it belongs to. */
function choisirPage(route, carnet) {
  const [chemin, requete = ''] = route.split('?');
  const [section, sousPage] = chemin.split('/');
  const params = new URLSearchParams(requete);

  switch (section) {
    case 'accueil':
      return ['accueil', <Accueil faits={carnet.faits.length} departFait={bilanCommence(carnet, 'initial')} />];
    case 'programme':
      return ['programme', <Programme />];
    case 'jour': {
      const numero = Number(sousPage);
      if (Number.isInteger(numero) && numero >= 1 && numero <= 31) {
        return ['programme', <Jour key={numero} numero={numero} />];
      }
      break;
    }
    case 'journal':
      if (!sousPage) return ['journal', <Journal />];
      if (sousPage === 'nouveau') {
        const piste = params.has('piste') ? Number(params.get('piste')) : null;
        return ['journal', <EntreeJournal key={route} piste={Number.isInteger(piste) ? piste : null} />];
      }
      return ['journal', <EntreeJournal key={sousPage} id={sousPage} />];
    case 'habitudes':
      return ['habitudes', <Habitudes />];
    case 'bilan':
      return ['bilan', sousPage ? <BilanForm key={sousPage} id={sousPage} /> : <Bilan />];
    case 'profil':
      return [null, <Profil />];
    case 'admin': {
      const numero = Number(chemin.split('/')[2]);
      if (sousPage === 'jour' && Number.isInteger(numero) && numero >= 1 && numero <= 31) {
        return [null, <AdminJour key={numero} numero={numero} />];
      }
      if (!sousPage) return [null, <Admin />];
      break;
    }
    case 'confidentialite':
      return [null, <Confidentialite />];
    default:
  }
  return [null, <Bientot titre="Page introuvable" />];
}

export default function App() {
  const route = useRoute();
  const carnet = useCarnet();
  const [onglet, page] = choisirPage(route, carnet);
  return <Cadre route={onglet}>{page}</Cadre>;
}
