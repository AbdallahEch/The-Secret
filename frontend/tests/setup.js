// Runs before every test file.
// Adds DOM matchers like toBeInTheDocument() and cleans up rendered components between tests.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { mockApi } from './utils/mockApi.js';

// No test should reach the real backend. By default, nobody is logged in.
beforeEach(() => {
  mockApi({});
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
