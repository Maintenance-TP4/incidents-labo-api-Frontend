/* @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ListeLocaux from './ListeLocaux';
import { api } from '../api/client';

const locaux = [
  { id: 1, nom: 'S-021', batiment: 'Pavillon S' },
  { id: 2, nom: 'A-101', batiment: 'Pavillon A' },
];

function afficher() {
  return render(<MemoryRouter><ListeLocaux /></MemoryRouter>);
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ListeLocaux', () => {
  it('affiche les locaux, le compteur et les liens vers leurs postes', async () => {
    const appel = vi.spyOn(api, 'listerLocaux').mockResolvedValue(locaux);
    afficher();
    expect(await screen.findByRole('heading', { name: 'S-021' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'A-101' })).toBeTruthy();
    expect(screen.getByText('Pavillon S')).toBeTruthy();
    expect(screen.getByText('2 local(aux)')).toBeTruthy();
    expect(screen.getByRole('link', { name: /S-021/ }).getAttribute('href')).toBe('/locaux/1/postes');
    expect(screen.getByRole('link', { name: /A-101/ }).getAttribute('href')).toBe('/locaux/2/postes');
    expect(screen.getByRole('link', { name: /Signaler un incident/ }).getAttribute('href')).toBe('/incidents/nouveau');
    expect(appel).toHaveBeenCalledTimes(1);
  });

  it('affiche le chargement pendant la requete', () => {
    vi.spyOn(api, 'listerLocaux').mockReturnValue(new Promise(() => {}));
    afficher();
    expect(screen.getByText(/chargement/i)).toBeTruthy();
  });

  it('affiche un message quand aucun local nest disponible', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue([]);
    afficher();
    expect(await screen.findByText('Aucun local enregistré.')).toBeTruthy();
    expect(screen.getByText('0 local(aux)')).toBeTruthy();
  });

  it('affiche une erreur si la requete echoue', async () => {
    vi.spyOn(api, 'listerLocaux').mockRejectedValue(new Error('Erreur 503'));
    afficher();
    expect((await screen.findByRole('alert')).textContent).toContain('Erreur 503');
  });
});
