import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { demarrerContenu } from './lib/contenu.js';
import { demarrerSynchro } from './lib/sync.js';
import './styles.css';

demarrerSynchro();
demarrerContenu();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
