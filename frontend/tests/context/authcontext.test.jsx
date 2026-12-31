import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../../src/Components/authcontext.jsx';

// Small component that shows the current user and lets the test change it.
function UserProbe() {
  const { user, setUser } = useAuth();
  return (
    <div>
      <p>{user ? `Logged in as ${user.email}` : 'Logged out'}</p>
      <button onClick={() => setUser({ email: 'test@example.com' })}>log in</button>
      <button onClick={() => setUser(null)}>log out</button>
    </div>
  );
}

describe('AuthProvider / useAuth', () => {
  it('starts with no user logged in', () => {
    render(
      <AuthProvider>
        <UserProbe />
      </AuthProvider>
    );

    expect(screen.getByText('Logged out')).toBeInTheDocument();
  });

  it('updates the user when setUser is called', async () => {
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <UserProbe />
      </AuthProvider>
    );

    await user.click(screen.getByRole('button', { name: 'log in' }));
    expect(screen.getByText('Logged in as test@example.com')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'log out' }));
    expect(screen.getByText('Logged out')).toBeInTheDocument();
  });

  it('throws a clear error when useAuth is used outside AuthProvider', () => {
    // React logs the thrown error to the console; silence it so the test output stays clean.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<UserProbe />)).toThrow('useAuth must be used inside <AuthProvider>');

    consoleError.mockRestore();
  });
});
