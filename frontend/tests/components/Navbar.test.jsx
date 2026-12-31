import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import Navbar from '../../src/Components/navbar.jsx';
import { useAuth } from '../../src/Components/authcontext.jsx';
import { mockApi } from '../utils/mockApi.js';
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

// Logs a fake user in without going through the login page.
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

  it('stays logged in and shows a message when logging out fails', async () => {
    mockApi({ 'POST /api/users/logout': [500] });
    const alertMock = vi.fn();
    vi.stubGlobal('alert', alertMock);
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole('button', { name: 'fake login' }));
    await user.click(screen.getByRole('button', { name: 'Log out' }));

    await vi.waitFor(() => expect(alertMock).toHaveBeenCalled());
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  });

  it('logs the user out when Log out is clicked', async () => {
    mockApi({ 'POST /api/users/logout': [204] });
    const user = userEvent.setup();
    renderNavbar();

    await user.click(screen.getByRole('button', { name: 'fake login' }));
    await user.click(screen.getByRole('button', { name: 'Log out' }));

    expect(await screen.findByRole('button', { name: 'Login/signUp' })).toBeInTheDocument();
  });
});
