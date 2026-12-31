import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import AuthPage from '../../src/Components/Authpage.jsx';
import { renderWithProviders } from '../utils/renderWithProviders.jsx';

const SIGN_UP_ONLY_FIELDS = ['Name', 'Family Name', 'Phone Number', 'Street Address', 'City'];

function renderAuthPage() {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<p>home page</p>} />
      <Route path="/login" element={<AuthPage />} />
    </Routes>,
    { route: '/login' }
  );
}

async function switchToSignUp(user) {
  await user.click(screen.getByText('Sign up'));
}

describe('AuthPage', () => {
  describe('login view (default)', () => {
    it('shows the email and password fields and a Log In button', () => {
      renderAuthPage();

      expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Log In' })).toBeInTheDocument();
    });

    it('does not show the sign-up-only fields', () => {
      renderAuthPage();

      for (const field of SIGN_UP_ONLY_FIELDS) {
        expect(screen.queryByPlaceholderText(field)).not.toBeInTheDocument();
      }
    });

    it('updates the email and password as the user types', async () => {
      const user = userEvent.setup();
      renderAuthPage();

      await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
      await user.type(screen.getByPlaceholderText('Password'), 'secret123');

      expect(screen.getByPlaceholderText('Email')).toHaveValue('test@example.com');
      expect(screen.getByPlaceholderText('Password')).toHaveValue('secret123');
    });

    it('hides the password while typing', () => {
      renderAuthPage();

      expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'password');
    });

    it('requires email and password, and checks the email format', () => {
      renderAuthPage();

      expect(screen.getByPlaceholderText('Email')).toBeRequired();
      expect(screen.getByPlaceholderText('Email')).toHaveAttribute('type', 'email');
      expect(screen.getByPlaceholderText('Password')).toBeRequired();
    });

    it('stays on the page when the filled form is submitted', async () => {
      const user = userEvent.setup();
      renderAuthPage();

      await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
      await user.type(screen.getByPlaceholderText('Password'), 'secret123');
      await user.click(screen.getByRole('button', { name: 'Log In' }));

      // handleLogIn is empty for now, so nothing should change and nothing should crash.
      expect(screen.getByRole('button', { name: 'Log In' })).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Email')).toHaveValue('test@example.com');
    });
  });

  describe('sign-up view', () => {
    it('shows all sign-up fields and a Sign Up button after clicking "Sign up"', async () => {
      const user = userEvent.setup();
      renderAuthPage();

      await switchToSignUp(user);

      for (const field of [...SIGN_UP_ONLY_FIELDS, 'Email', 'Password']) {
        expect(screen.getByPlaceholderText(field)).toBeInTheDocument();
      }
      expect(screen.getByRole('button', { name: 'Sign Up' })).toBeInTheDocument();
    });

    it('updates every sign-up field as the user types', async () => {
      const user = userEvent.setup();
      renderAuthPage();
      await switchToSignUp(user);

      const values = {
        Name: 'Jane',
        'Family Name': 'Doe',
        Email: 'jane@example.com',
        'Phone Number': '0612345678',
        'Street Address': '1 Main Street',
        City: 'Paris',
        Password: 'secret123',
      };

      for (const [placeholder, value] of Object.entries(values)) {
        await user.type(screen.getByPlaceholderText(placeholder), value);
      }
      for (const [placeholder, value] of Object.entries(values)) {
        expect(screen.getByPlaceholderText(placeholder)).toHaveValue(value);
      }
    });

    it('requires every sign-up field', async () => {
      const user = userEvent.setup();
      renderAuthPage();
      await switchToSignUp(user);

      for (const field of [...SIGN_UP_ONLY_FIELDS, 'Email', 'Password']) {
        expect(screen.getByPlaceholderText(field)).toBeRequired();
      }
    });

    it('goes back to the login view after clicking "Log in"', async () => {
      const user = userEvent.setup();
      renderAuthPage();
      await switchToSignUp(user);

      await user.click(screen.getByText('Log in'));

      expect(screen.getByRole('button', { name: 'Log In' })).toBeInTheDocument();
      for (const field of SIGN_UP_ONLY_FIELDS) {
        expect(screen.queryByPlaceholderText(field)).not.toBeInTheDocument();
      }
    });

    it('keeps the typed email when switching between views', async () => {
      const user = userEvent.setup();
      renderAuthPage();

      await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
      await switchToSignUp(user);

      expect(screen.getByPlaceholderText('Email')).toHaveValue('test@example.com');
    });
  });

  it('goes to the home page when "Back to Home Page" is clicked', async () => {
    const user = userEvent.setup();
    renderAuthPage();

    await user.click(screen.getByRole('button', { name: 'Back to Home Page' }));

    expect(screen.getByText('home page')).toBeInTheDocument();
  });
});
