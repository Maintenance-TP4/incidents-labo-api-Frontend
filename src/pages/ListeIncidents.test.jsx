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
  vi.unstubAllGlobals();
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

// Simule le navigateur sans déclencher un véritable téléchargement dans jsdom.
function simulerTelechargement() {
  const creer = vi.fn().mockReturnValue('blob:rapport-test');
  const liberer = vi.fn();
  class UrlSimulee extends URL {
    static createObjectURL = creer;
    static revokeObjectURL = liberer;
  }
  vi.stubGlobal('URL', UrlSimulee);
  const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
    expect(this.download).toBe('incidents.csv');
    expect(this.href).toBe('blob:rapport-test');
    expect(document.body.contains(this)).toBe(true);
  });
  return { creer, liberer, clic };
}

describe('Export CSV depuis la liste des incidents', () => {
  it('télécharge tous les incidents et libère l’URL temporaire', async () => {
    afficherListe();
    const fichier = new Blob(['id;description']);
    const exporter = vi.spyOn(api, 'exporterIncidents').mockResolvedValue(fichier);
    const { creer, liberer, clic } = simulerTelechargement();
    await screen.findByText('Ecran noir');
    fireEvent.click(screen.getByRole('button', { name: 'Exporter CSV' }));
    await waitFor(() => expect(clic).toHaveBeenCalledTimes(1));
    expect(exporter).toHaveBeenCalledWith({});
    expect(creer).toHaveBeenCalledWith(fichier);
    expect(liberer).toHaveBeenCalledWith('blob:rapport-test');
    expect(document.querySelector('a[download="incidents.csv"]')).toBeNull();
  });

  it('exporte uniquement les critères actifs', async () => {
    const appel = afficherListe();
    const exporter = vi.spyOn(api, 'exporterIncidents').mockResolvedValue(new Blob());
    const { clic } = simulerTelechargement();
    await screen.findByText('Ecran noir');
    appel.mockResolvedValue([incidents[0]]);
    changer('Local', '1');
    await verifierResultat(appel, { localId: '1' }, 'Ecran noir');
    changer('Priorité', 'HAUTE');
    await verifierResultat(appel, { localId: '1', priorite: 'HAUTE' }, 'Ecran noir');
    fireEvent.click(screen.getByRole('button', { name: 'Exporter CSV' }));
    await waitFor(() => expect(clic).toHaveBeenCalledTimes(1));
    expect(exporter).toHaveBeenCalledWith({ localId: '1', priorite: 'HAUTE' });
  });

  it('autorise un CSV vide contenant seulement les en-têtes', async () => {
    const appel = afficherListe();
    const exporter = vi.spyOn(api, 'exporterIncidents').mockResolvedValue(new Blob(['id;description']));
    const { clic } = simulerTelechargement();
    await screen.findByText('Ecran noir');
    appel.mockResolvedValue([]);
    changer('Statut', 'FERME');
    await screen.findByText('Aucun incident ne correspond aux filtres sélectionnés.');
    fireEvent.click(screen.getByRole('button', { name: 'Exporter CSV' }));
    await waitFor(() => expect(clic).toHaveBeenCalledTimes(1));
    expect(exporter).toHaveBeenCalledWith({ statut: 'FERME' });
  });

  it('désactive l’export pendant une requête et évite les doubles clics', async () => {
    afficherListe();
    let resoudre;
    const exporter = vi.spyOn(api, 'exporterIncidents').mockImplementation(
      () => new Promise((resolve) => { resoudre = resolve; }),
    );
    const { clic } = simulerTelechargement();
    await screen.findByText('Ecran noir');
    fireEvent.click(screen.getByRole('button', { name: 'Exporter CSV' }));
    const bouton = screen.getByRole('button', { name: 'Exportation…' });
    expect(bouton.disabled).toBe(true);
    fireEvent.click(bouton);
    expect(exporter).toHaveBeenCalledTimes(1);
    await act(async () => { resoudre(new Blob()); });
    expect(clic).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Exporter CSV' }).disabled).toBe(false);
  });

  it('affiche l’erreur d’export et permet une nouvelle tentative', async () => {
    afficherListe();
    const exporter = vi.spyOn(api, 'exporterIncidents').mockRejectedValueOnce(new Error('Export impossible'));
    exporter.mockResolvedValue(new Blob());
    const { clic } = simulerTelechargement();
    await screen.findByText('Ecran noir');
    fireEvent.click(screen.getByRole('button', { name: 'Exporter CSV' }));
    await screen.findByText('Export impossible');
    expect(clic).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Exporter CSV' }));
    await waitFor(() => expect(clic).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Export impossible')).toBeNull();
  });

  it('désactive l’export pour une période invalide', async () => {
    afficherListe();
    const exporter = vi.spyOn(api, 'exporterIncidents').mockResolvedValue(new Blob());
    await screen.findByText('Ecran noir');
    changer('Date de début', '2026-12-09');
    changer('Date de fin', '2026-12-01');
    const bouton = screen.getByRole('button', { name: 'Exporter CSV' });
    expect(bouton.disabled).toBe(true);
    fireEvent.click(bouton);
    expect(exporter).not.toHaveBeenCalled();
  });
});
