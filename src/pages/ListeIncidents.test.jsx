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
    posteId: 11,
    dateSignalement: '2026-12-01T10:00:00',
    priorite: 'HAUTE',
    statut: 'OUVERT',
  },
  {
    id: 2,
    description: 'Clavier defectueux',
    posteId: 22,
    dateSignalement: '2026-12-05T16:00:00',
    priorite: 'BASSE',
    statut: 'RESOLU',
  },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function simulerLocaux() {
  vi.spyOn(api, 'listerLocaux').mockResolvedValue([
    { id: 1, nom: 'S-021' }, { id: 2, nom: 'S-028' },
  ]);
  vi.spyOn(api, 'listerPostes').mockImplementation(async (localId) => (
    localId === 1 ? [{ id: 11 }] : [{ id: 22 }]
  ));
}

function afficherListe() {
  simulerLocaux();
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
    simulerLocaux();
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

  it('recherche une description sans tenir compte des accents et de la casse', async () => {
    afficherListe();
    await screen.findByText('Ecran noir');
    fireEvent.change(screen.getByLabelText('Recherche'), { target: { value: 'ÉCRAN' } });
    expect(screen.getByText('Ecran noir')).toBeTruthy();
    expect(screen.queryByText('Clavier defectueux')).toBeNull();
  });

  it('filtre selon le local du poste', async () => {
    afficherListe();
    await screen.findByText('Ecran noir');
    fireEvent.change(screen.getByLabelText('Local'), { target: { value: '2' } });
    expect(screen.getByText('Clavier defectueux')).toBeTruthy();
    expect(screen.queryByText('Ecran noir')).toBeNull();
  });

  it('inclut les incidents de la date de fin', async () => {
    afficherListe();
    await screen.findByText('Ecran noir');
    fireEvent.change(screen.getByLabelText('Date de début'), { target: { value: '2026-12-05' } });
    fireEvent.change(screen.getByLabelText('Date de fin'), { target: { value: '2026-12-05' } });
    expect(screen.getByText('Clavier defectueux')).toBeTruthy();
    expect(screen.queryByText('Ecran noir')).toBeNull();
  });

  it('refuse une plage de dates inversée', async () => {
    afficherListe();
    await screen.findByText('Ecran noir');
    fireEvent.change(screen.getByLabelText('Date de début'), { target: { value: '2026-12-06' } });
    fireEvent.change(screen.getByLabelText('Date de fin'), { target: { value: '2026-12-01' } });
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByText('Ecran noir')).toBeNull();
  });

  it('combine les filtres et permet de les réinitialiser', async () => {
    afficherListe();
    await screen.findByText('Ecran noir');
    fireEvent.change(screen.getByLabelText('Local'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Priorité'), { target: { value: 'BASSE' } });
    expect(screen.getByText('Aucun incident ne correspond aux filtres sélectionnés.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser' }));
    expect(screen.getByText('Ecran noir')).toBeTruthy();
    expect(screen.getByText('Clavier defectueux')).toBeTruthy();
  });

});
