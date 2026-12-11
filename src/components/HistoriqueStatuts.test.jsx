// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { api } from '../api/client';
import HistoriqueStatuts from './HistoriqueStatuts';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('HistoriqueStatuts', () => {
  it('affiche une transition initiale sans identifiant recue du backend', async () => {
    const transition = {
      ancienStatut: null,
      nouveauStatut: 'OUVERT',
      dateModification: '2026-12-09T04:20:04.216865766',
    };

    const lire = vi.spyOn(api, 'listerHistoriqueStatuts')
      .mockResolvedValue([transition]);

    render(<HistoriqueStatuts incidentId="1" />);

    const tableau = await screen.findByRole('table', {
      name: 'Historique des statuts',
    });

    expect(lire).toHaveBeenCalledWith('1');
    expect(within(tableau).getByRole('cell', { name: 'Ouvert' })).toBeTruthy();
    expect(within(tableau).getByRole('cell', { name: '—' })).toBeTruthy();

    const date = tableau.querySelector('time');
    expect(date.getAttribute('datetime')).toBe(transition.dateModification);
    expect(date.textContent).not.toContain('Invalid Date');
  });
});
