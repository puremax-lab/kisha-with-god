import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { demarrerContenu } from './lib/contenu.js';
import { demarrerSynchro } from './lib/sync.js';
import './styles.css';

demarrerSynchro();
demarrerContenu();

// Home-screen install and offline opening (see public/sw.js). Not in development,
// where a cached copy would hide the changes being made.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
