import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Navbar from '../../src/Components/navbar.jsx';
import { Home } from '../../src/Components/Home.jsx';
import { renderWithProviders } from '../utils/renderWithProviders.jsx';

// The navbar is included so the tests can click on it as something outside the side bar.
function renderHome() {
  const { container } = renderWithProviders(
    <>
      <Navbar />
      <Home />
    </>
  );

  return {
    user: userEvent.setup(),
    page: container.querySelector('.homepage-container'),
    navbar: container.querySelector('.navbar'),
    menuButton: container.querySelector('.menu-btn'),
    sideBar: container.querySelector('.side-bar'),
  };
}

// CSS isn't loaded in the tests, so they check the "open" class that shows the side bar.
describe('Home side bar', () => {
  it('starts closed', () => {
    const { sideBar } = renderHome();

    expect(sideBar).not.toHaveClass('open');
  });

  it('opens and closes with the menu button', async () => {
    const { user, menuButton, sideBar } = renderHome();

    await user.click(menuButton);
    expect(sideBar).toHaveClass('open');

    await user.click(menuButton);
    expect(sideBar).not.toHaveClass('open');
  });

  it('also works when the click lands on a line of the menu icon', async () => {
    const { user, menuButton, sideBar } = renderHome();
    const line = menuButton.querySelector('span');

    await user.click(line);
    expect(sideBar).toHaveClass('open');

    await user.click(line);
    expect(sideBar).not.toHaveClass('open');
  });

  it('shows the category buttons inside the side bar', () => {
    const { sideBar } = renderHome();

    for (const name of ['All Products', 'Pajamas', 'Lingerie', 'Essentials']) {
      expect(sideBar).toContainElement(screen.getByRole('button', { name }));
    }
  });

  it('closes when the page outside it is clicked', async () => {
    const { user, page, menuButton, sideBar } = renderHome();

    await user.click(menuButton);
    expect(sideBar).toHaveClass('open');

    await user.click(page);
    expect(sideBar).not.toHaveClass('open');
  });

  it('closes when the navbar is clicked', async () => {
    const { user, navbar, menuButton, sideBar } = renderHome();

    await user.click(menuButton);
    expect(sideBar).toHaveClass('open');

    await user.click(navbar);
    expect(sideBar).not.toHaveClass('open');
  });

  it('stays open when something inside it is clicked', async () => {
    const { user, menuButton, sideBar } = renderHome();

    await user.click(menuButton);
    await user.click(sideBar);
    expect(sideBar).toHaveClass('open');

    await user.click(screen.getByRole('button', { name: 'Pajamas' }));
    expect(sideBar).toHaveClass('open');
  });

  it('stays closed when the page is clicked while it is closed', async () => {
    const { user, page, sideBar } = renderHome();

    await user.click(page);
    expect(sideBar).not.toHaveClass('open');
  });
});
