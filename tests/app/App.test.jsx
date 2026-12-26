import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App.jsx';

// App already includes AuthProvider, so it only needs a router around it.
function renderApp(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>
  );
}

describe('App routing', () => {
  it('shows the navbar and home page at "/"', () => {
    renderApp('/');

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(document.querySelector('.menu-btn')).toBeInTheDocument();
  });

  it('shows the login page without the navbar at "/login"', () => {
    renderApp('/login');

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log In' })).toBeInTheDocument();
  });

  it('can go from home to login and back using the buttons', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Login/signUp' }));
    expect(screen.getByRole('button', { name: 'Log In' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Back to Home Page' }));
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(document.querySelector('.menu-btn')).toBeInTheDocument();
  });
});
