
/* @vitest-environment jsdom */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BarreNavigation from './BarreNavigation';

afterEach(cleanup);

describe('BarreNavigation', () => {
  it('affiche le nom LabFix et les liens de navigation', () => {
    render(
      <MemoryRouter>
        <BarreNavigation />
      </MemoryRouter>
    );

    expect(screen.getByText('LabFix')).toBeTruthy();

    expect(
      screen.getByRole('link', { name: 'Locaux et postes' })
    ).toBeTruthy();

    expect(
      screen.getByRole('link', { name: 'Incidents' })
    ).toBeTruthy();

    expect(
      screen.getByRole('link', { name: 'Signaler un incident' })
    ).toBeTruthy();
  });

  it('indique la page des incidents comme active', () => {
    render(
      <MemoryRouter initialEntries={['/incidents']}>
        <BarreNavigation />
      </MemoryRouter>
    );

    const lien = screen.getByRole('link', {
      name: 'Incidents',
    });

    expect(lien.getAttribute('aria-current')).toBe('location');
  });

  it('indique le formulaire de signalement comme actif', () => {
    render(
      <MemoryRouter initialEntries={['/incidents/nouveau']}>
        <BarreNavigation />
      </MemoryRouter>
    );

    const lien = screen.getByRole('link', {
      name: 'Signaler un incident',
    });

    expect(lien.getAttribute('aria-current')).toBe('location');
  });
});
