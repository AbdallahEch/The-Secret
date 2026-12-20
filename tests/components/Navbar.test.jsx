import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../../src/Components/navbar.jsx';
import { useAuth } from '../../src/Components/authcontext.jsx';
import { renderWithProviders } from '../utils/renderWithProviders.jsx';

// Stand-in pages so the tests can see where the navbar sends the user.
function TestRoutes() {
  return (
    <Routes>
      <Route path="/" element={<p>home page</p>} />
      <Route path="/login" element={<p>login page</p>} />
    </Routes>
  );
}

// Logs a fake user in, since the real login logic isn't written yet.
function FakeLogin() {
  const { setUser } = useAuth();
  return <button onClick={() => setUser({ email: 'test@example.com' })}>fake login</button>;
}

function renderNavbar(route = '/') {
  return renderWithProviders(
    <>
      <FakeLogin />
      <Navbar />
      <TestRoutes />
    </>,
    { route }
  );
}

describe('Navbar', () => {
  it('shows the logo', () => {
    renderNavbar();

    expect(screen.getByText('The Secret')).toBeInTheDocument();
  });

  it('shows the Login/signUp button when logged out', () => {
    renderNavbar();

    expect(screen.getByRole('button', { name: 'Login/signUp' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
  });

  it('goes to the login page when Login/signUp is clicked', async () => {
    const user = userEvent.setup();
    renderNavbar('/');

    await user.click(screen.getByRole('button', { name: 'Login/signUp' }));

    expect(screen.getByText('login page')).toBeInTheDocument();
  });

  it('goes to the home page when the logo is clicked', async () => {
    const user = userEvent.setup();
    renderNavbar('/login');

    await user.click(screen.getByText('The Secret'));

    expect(screen.getByText('home page')).toBeInTheDocument();
  });

  it('shows Log out instead of Login/signUp when a user is logged in', async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole('button', { name: 'fake login' }));

    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Login/signUp' })).not.toBeInTheDocument();
  });

  it('logs the user out when Log out is clicked', async () => {
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole('button', { name: 'fake login' }));
    await user.click(screen.getByRole('button', { name: 'Log out' }));

    expect(screen.getByRole('button', { name: 'Login/signUp' })).toBeInTheDocument();
  });
});
