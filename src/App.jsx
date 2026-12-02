import { lazy, Suspense } from 'react';
import Cadre from './components/Cadre.jsx';
import Accueil from './pages/Accueil.jsx';
import Introuvable from './pages/Introuvable.jsx';
import Bilan from './pages/Bilan.jsx';
import Confidentialite from './pages/Confidentialite.jsx';
import Profil from './pages/Profil.jsx';
import BilanForm from './pages/BilanForm.jsx';
import EntreeJournal from './pages/EntreeJournal.jsx';
import Habitudes from './pages/Habitudes.jsx';
import Journal from './pages/Journal.jsx';
import Jour from './pages/Jour.jsx';
import PageInvitation from './pages/PageInvitation.jsx';
import Programme from './pages/Programme.jsx';
import { bilanCommence, useCarnet } from './lib/carnet.js';
import { useAcces } from './lib/acces.js';
import { useRoute } from './lib/route.js';
import { jourDuProgramme } from './lib/dates.js';

// Only Kisha uses the admin space: participants never download it.
const Admin = lazy(() => import('./pages/Admin.jsx'));
const AdminJour = lazy(() => import('./pages/AdminJour.jsx'));

// Tabs that hold what the participant writes: a space is needed to use them.
const PERSONNELLES = ['journal', 'habitudes', 'bilan'];

/** Which page to show for a route, and which tab it belongs to. */
function choisirPage(route, carnet, acces) {
  const [chemin, requete = ''] = route.split('?');
  const [section, sousPage] = chemin.split('/');
  const params = new URLSearchParams(requete);

  if (PERSONNELLES.includes(section) && acces !== 'ecrire') {
    return [section, acces === 'invite' ? <PageInvitation section={section} /> : null];
  }

  switch (section) {
    case 'accueil':
      return ['accueil', <Accueil faits={carnet.faits.length} departFait={bilanCommence(carnet, 'initial')}
        invite={acces === 'invite'} rappel={acces === 'ecrire' && !carnet.faits.includes(jourDuProgramme())} />];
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
      return [null, <Profil key={route} inscription={params.has('inscription')} retour={params.get('retour')} />];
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
  return [null, <Introuvable />];
}

export default function App() {
  const route = useRoute();
  const carnet = useCarnet();
  const acces = useAcces();
  const [onglet, page] = choisirPage(route, carnet, acces);
  return <Cadre route={onglet}><Suspense fallback={null}>{page}</Suspense></Cadre>;
}
