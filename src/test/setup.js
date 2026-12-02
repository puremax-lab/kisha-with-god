import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { act, cleanup } from '@testing-library/react';
import { fermerFelicitation } from '../lib/felicitation.js';

afterEach(() => {
  cleanup();
  act(() => fermerFelicitation()); // the pop-up is shared: none left for the next test
});

// jsdom does not implement scrolling; the router scrolls to the top on each page change.
window.scrollTo = () => {};
