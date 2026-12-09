/* @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
  act,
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
  vi.spyOn(api, 'listerPostes').mockImplementation(async(localId) => (
    localId === 1 ? [{ id: 11 }] : [{ id: 22 }]
  ));
}

function afficherListe() {
  simulerLocaux();
  const appel = vi.spyOn(api, 'listerIncidents').mockResolvedValue(incidents);
  render(<MemoryRouter><ListeIncidents /></MemoryRouter>);
  return appel;
}

function changer(nom, valeur) {
  fireEvent.change(screen.getByLabelText(nom), { target: { value: valeur } });
}

async function verifierResultat(appel, parametres, description) {
  await waitFor(() => expect(appel).toHaveBeenLastCalledWith(parametres));
  expect(await screen.findByText(description)).toBeTruthy();
}

describe('ListeIncidents', () => {
  it('affiche la liste initiale et les locaux', async () => {
    const appel = afficherListe();
    await verifierResultat(appel, {}, 'Ecran noir');
    expect(screen.getByText('Clavier defectueux')).toBeTruthy();
    expect(screen.getByRole('cell', { name: 'S-021' })).toBeTruthy();
    expect(screen.getByRole('cell', { name: '2026-12-05' })).toBeTruthy();
  });

  it.each([
    ['Priorité', 'HAUTE', { priorite: 'HAUTE' }, 0],
    ['Statut', 'RESOLU', { statut: 'RESOLU' }, 1],
    ['Recherche', 'ÉCRAN', { recherche: 'ÉCRAN' }, 0],
    ['Local', '2', { localId: '2' }, 1],
  ])('transmet le filtre %s et affiche la réponse du serveur', async (nom, valeur, parametres, index) => {
    const appel = afficherListe();
    await screen.findByText('Ecran noir');
    appel.mockResolvedValueOnce([incidents[index]]);
    changer(nom, valeur);
    await verifierResultat(appel, parametres, incidents[index].description);
    expect(screen.queryByText(incidents[1 - index].description)).toBeNull();
    expect(screen.getByText('1 résultat(s)')).toBeTruthy();
    expect(screen.getByText('Total des incidents').parentElement.textContent).toBe('Total des incidents2');
  });

  it('transmet les deux dates au format ISO', async () => {
    const appel = afficherListe();
    await screen.findByText('Ecran noir');
    appel.mockResolvedValue([incidents[1]]);
    changer('Date de début', '2026-12-05');
    changer('Date de fin', '2026-12-05');
    await verifierResultat(appel, { dateDebut: '2026-12-05', dateFin: '2026-12-05' }, 'Clavier defectueux');
    expect(screen.queryByText('Ecran noir')).toBeNull();
  });

  it('refuse une plage inversée sans envoyer de requête invalide', async () => {
    const appel = afficherListe();
    await screen.findByText('Ecran noir');
    appel.mockResolvedValue([]);
    changer('Date de début', '2026-12-06');
    await screen.findByText('Aucun incident ne correspond aux filtres sélectionnés.');
    const nombre = appel.mock.calls.length;
    changer('Date de fin', '2026-12-01');
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(appel).toHaveBeenCalledTimes(nombre);
    expect(screen.queryByText('Ecran noir')).toBeNull();
  });

  it('combine les critères et recharge la liste lors de la réinitialisation', async () => {
    const appel = afficherListe();
    await screen.findByText('Ecran noir');
    appel.mockResolvedValue([incidents[0]]);
    changer('Local', '1');
    await verifierResultat(appel, { localId: '1' }, 'Ecran noir');
    appel.mockResolvedValueOnce([]);
    changer('Priorité', 'BASSE');
    await waitFor(() => expect(appel).toHaveBeenLastCalledWith({ localId: '1', priorite: 'BASSE' }));
    await screen.findByText('Aucun incident ne correspond aux filtres sélectionnés.');
    appel.mockResolvedValue(incidents);
    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser' }));
    await verifierResultat(appel, {}, 'Ecran noir');
    expect(screen.getByText('Clavier defectueux')).toBeTruthy();
  });

  it('affiche une erreur lors du chargement initial', async () => {
    simulerLocaux();
    vi.spyOn(api, 'listerIncidents').mockRejectedValue(new Error('Erreur 502'));
    render(<MemoryRouter><ListeIncidents /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('Erreur 502')).toBeTruthy();
  });

  it('permet de réinitialiser après une erreur du filtrage', async () => {
    const appel = afficherListe();
    await screen.findByText('Ecran noir');
    appel.mockRejectedValueOnce(new Error('Erreur de recherche'));
    changer('Recherche', 'test');
    expect(await screen.findByText('Erreur de recherche')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser' }));
    await verifierResultat(appel, {}, 'Ecran noir');
  });

  it('ignore une ancienne réponse arrivée après la réponse la plus récente', async () => {
    const appel = afficherListe();
    await screen.findByText('Ecran noir');
    let resoudre;
    appel.mockImplementationOnce(() => new Promise((resolve) => { resoudre = resolve; }));
    changer('Recherche', 'ecran');
    await waitFor(() => expect(appel).toHaveBeenLastCalledWith({ recherche: 'ecran' }));
    appel.mockResolvedValueOnce([incidents[1]]);
    changer('Recherche', 'clavier');
    await verifierResultat(appel, { recherche: 'clavier' }, 'Clavier defectueux');
    await act(async () => { resoudre([incidents[0]]); });
    expect(screen.queryByText('Ecran noir')).toBeNull();
    expect(screen.getByText('Clavier defectueux')).toBeTruthy();
  });
});
