/* @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ListePostes from './ListePostes';
import { api } from '../api/client';

const local = { id: 1, nom: 'S-021', batiment: 'Pavillon S' };
const postes = [
  { id: 1, numero: '01', etat: 'FONCTIONNEL' },
  { id: 2, numero: '02', etat: 'HORS_SERVICE' },
  { id: 3, numero: '03', etat: 'MAINTENANCE' },
];

function afficher() {
  return render(
    <MemoryRouter initialEntries={['/locaux/1/postes']}>
      <Routes><Route path="/locaux/:localId/postes" element={<ListePostes />} /></Routes>
    </MemoryRouter>
  );
}

function verifierCompteur(libelle, valeur) {
  expect(screen.getByText(libelle, { selector: ".indicateur-liste span" }).parentElement.querySelector('strong').textContent).toBe(String(valeur));
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ListePostes', () => {
  it('charge le bon local et affiche les postes et leurs etats', async () => {
    const appelLocal = vi.spyOn(api, 'trouverLocal').mockResolvedValue(local);
    const appelPostes = vi.spyOn(api, 'listerPostes').mockResolvedValue(postes);
    afficher();
    expect(await screen.findByRole('heading', { name: 'Postes — S-021' })).toBeTruthy();
    expect(screen.getByText(/Pavillon S/)).toBeTruthy();
    expect(appelLocal).toHaveBeenCalledWith('1');
    expect(appelPostes).toHaveBeenCalledWith('1');
    verifierCompteur('Total des postes', 3);
    verifierCompteur('Fonctionnels', 1);
    verifierCompteur('Hors service', 1);
    const carte1 = screen.getByRole('heading', { name: 'Poste 01' }).closest('li');
    const carte2 = screen.getByRole('heading', { name: 'Poste 02' }).closest('li');
    const carte3 = screen.getByRole('heading', { name: 'Poste 03' }).closest('li');
    expect(within(carte1).getByText('Fonctionnel').classList.contains('badge--succes')).toBe(true);
    expect(within(carte2).getByText('Hors service').classList.contains('badge--danger')).toBe(true);
    expect(carte2.classList.contains('carte-poste--danger')).toBe(true);
    expect(within(carte3).getByText('MAINTENANCE')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Retour aux locaux/ }).getAttribute('href')).toBe('/');
  });

  it('affiche le chargement pendant les requetes', () => {
    vi.spyOn(api, 'trouverLocal').mockReturnValue(new Promise(() => {}));
    vi.spyOn(api, 'listerPostes').mockReturnValue(new Promise(() => {}));
    afficher();
    expect(screen.getByRole('heading', { name: 'Postes informatiques' })).toBeTruthy();
    expect(screen.getByText(/chargement/i)).toBeTruthy();
  });

  it('affiche un inventaire vide et des compteurs a zero', async () => {
    vi.spyOn(api, 'trouverLocal').mockResolvedValue(local);
    vi.spyOn(api, 'listerPostes').mockResolvedValue([]);
    afficher();
    expect(await screen.findByText('Aucun poste enregistré pour ce local.')).toBeTruthy();
    verifierCompteur('Total des postes', 0);
    verifierCompteur('Fonctionnels', 0);
    verifierCompteur('Hors service', 0);
  });

  it('affiche une erreur si les postes ne peuvent pas etre charges', async () => {
    vi.spyOn(api, 'trouverLocal').mockResolvedValue(local);
    vi.spyOn(api, 'listerPostes').mockRejectedValue(new Error('Erreur 502'));
    afficher();
    expect((await screen.findByRole('alert')).textContent).toContain('Erreur 502');
  });
});
