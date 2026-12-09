
/* @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  render,
  screen,
  fireEvent,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ListeIncidents from './ListeIncidents';
import { api } from '../api/client';

const incidents = [
  {
    id: 1,
    description: 'Ecran noir',
    priorite: 'HAUTE',
    statut: 'OUVERT',
  },
  {
    id: 2,
    description: 'Clavier defectueux',
    priorite: 'BASSE',
    statut: 'RESOLU',
  },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function afficherListe() {
  vi.spyOn(api, 'listerIncidents')
    .mockResolvedValue(incidents);

  render(
    <MemoryRouter>
      <ListeIncidents />
    </MemoryRouter>
  );
}

describe('ListeIncidents', () => {
  it('affiche les incidents recus du backend', async () => {
    afficherListe();

    expect(
      await screen.findByText('Ecran noir')
    ).toBeTruthy();

    expect(
      screen.getByText('Clavier defectueux')
    ).toBeTruthy();
  });

  it('filtre les incidents par priorite', async () => {
    afficherListe();

    await screen.findByText('Ecran noir');

    fireEvent.change(screen.getByLabelText('Priorité'), {
      target: { value: 'HAUTE' },
    });

    expect(screen.getByText('Ecran noir')).toBeTruthy();

    expect(
      screen.queryByText('Clavier defectueux')
    ).toBeNull();
  });

  it('filtre les incidents par statut', async () => {
    afficherListe();

    await screen.findByText('Ecran noir');

    fireEvent.change(screen.getByLabelText('Statut'), {
      target: { value: 'RESOLU' },
    });

    expect(
      screen.getByText('Clavier defectueux')
    ).toBeTruthy();

    expect(screen.queryByText('Ecran noir')).toBeNull();
  });

  it('affiche une erreur lorsque le backend est inaccessible', async () => {
    vi.spyOn(api, 'listerIncidents')
      .mockRejectedValue(new Error('Erreur 502'));

    render(
      <MemoryRouter>
        <ListeIncidents />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('alert')
    ).toBeTruthy();

    expect(screen.getByText('Erreur 502')).toBeTruthy();
  });
});
