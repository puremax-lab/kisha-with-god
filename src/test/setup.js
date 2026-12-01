import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => cleanup());

// jsdom does not implement scrolling; the router scrolls to the top on each page change.
window.scrollTo = () => {};
