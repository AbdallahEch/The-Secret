import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../src/Components/authcontext.jsx';

/**
 * Renders a component the same way the real app does: inside a router and the AuthProvider.
 * `route` sets the starting URL (MemoryRouter keeps the URL in memory instead of the browser).
 */
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}
