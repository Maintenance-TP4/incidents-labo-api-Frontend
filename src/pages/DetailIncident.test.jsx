/* @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { api } from '../api/client';
import DetailIncident from './DetailIncident';

const incident = {
  id: 42, posteId: 3, description: 'Écran noir', priorite: 'HAUTE',
  statut: 'ASSIGNE', dateSignalement: '2026-12-10T12:00:00Z',
};
const transition = {
  id: 7, ancienStatut: 'ASSIGNE', nouveauStatut: 'EN_COURS', dateModification: '2026-12-10T16:30:00Z',
};

function ouvrirFiche() {
  return render(
    <MemoryRouter initialEntries={['/incidents/42']}>
      <Routes><Route path="/incidents/:id" element={<DetailIncident />} /></Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.spyOn(api, 'listerCommentaires').mockResolvedValue([]);
  vi.spyOn(api, 'trouverIncident').mockResolvedValue(incident);
  vi.spyOn(api, 'trouverPoste').mockResolvedValue({ numero: '03', etat: 'FONCTIONNEL' });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Historique dans la fiche incident', () => {
  it('affiche la transition horodatée enregistrée par le serveur', async () => {
    const lire = vi.spyOn(api, 'listerHistoriqueStatuts').mockResolvedValue([transition]);
    ouvrirFiche();

    const tableau = await screen.findByRole('table', { name: 'Historique des statuts' });
    expect(lire).toHaveBeenCalledWith('42');
    expect(within(tableau).getByRole('cell', { name: 'Assigné' })).toBeTruthy();
    expect(within(tableau).getByRole('cell', { name: 'En cours' })).toBeTruthy();
    expect(tableau.querySelector('time').getAttribute('datetime')).toBe(transition.dateModification);
  });

  it('relit le journal après le changement et à la réouverture de la fiche', async () => {
    const lire = vi.spyOn(api, 'listerHistoriqueStatuts').mockResolvedValueOnce([]).mockResolvedValue([transition]);
    const modifier = vi.spyOn(api, 'changerStatutIncident').mockResolvedValue(null);
    const vue = ouvrirFiche();
    await screen.findByText('Aucun changement de statut pour cet incident.');

    fireEvent.click(screen.getByRole('button', { name: 'EN_COURS' }));
    await screen.findByRole('cell', { name: 'En cours' });
    expect(modifier).toHaveBeenCalledWith('42', 'EN_COURS');
    expect(screen.getByRole('button', { name: 'EN_COURS' }).disabled).toBe(true);
    expect(lire).toHaveBeenCalledTimes(2);

    vue.unmount();
    vi.mocked(api.trouverIncident).mockResolvedValue({ ...incident, statut: 'EN_COURS' });
    ouvrirFiche();
    await screen.findByRole('cell', { name: 'En cours' });
    expect(lire).toHaveBeenCalledTimes(3);
    expect(modifier).toHaveBeenCalledTimes(1);
  });

  it('garde la fiche utilisable quand la lecture de l’historique échoue', async () => {
    vi.spyOn(api, 'listerHistoriqueStatuts').mockRejectedValue(new Error('Erreur 503'));
    ouvrirFiche();

    const section = await screen.findByRole('region', { name: 'Historique des statuts' });
    expect((await within(section).findByRole('alert')).textContent).toContain('Erreur 503');
    expect(screen.getByText('Écran noir')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'EN_COURS' }).disabled).toBe(false);
  });

  it('conserve le statut et le journal si le serveur refuse le changement', async () => {
    const lire = vi.spyOn(api, 'listerHistoriqueStatuts').mockResolvedValue([]);
    vi.spyOn(api, 'changerStatutIncident').mockRejectedValue(new Error('Transition refusée'));
    ouvrirFiche();
    await screen.findByText('Aucun changement de statut pour cet incident.');

    fireEvent.click(screen.getByRole('button', { name: 'EN_COURS' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Transition refusée');
    expect(screen.getByRole('button', { name: 'ASSIGNE' }).disabled).toBe(true);
    expect(lire).toHaveBeenCalledTimes(1);
  });

  it('ignore une ancienne lecture qui se termine après le nouveau changement', async () => {
    const lectureInitiale = Promise.withResolvers();
    vi.spyOn(api, 'listerHistoriqueStatuts').mockReturnValueOnce(lectureInitiale.promise).mockResolvedValue([transition]);
    vi.spyOn(api, 'changerStatutIncident').mockResolvedValue({ ...incident, statut: 'EN_COURS' });
    ouvrirFiche();
    const section = await screen.findByRole('region', { name: 'Historique des statuts' });
    expect(within(section).getByRole('status')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'EN_COURS' }));
    await screen.findByRole('cell', { name: 'En cours' });
    await act(async () => { lectureInitiale.resolve([]); });
    expect(screen.getByRole('cell', { name: 'En cours' })).toBeTruthy();
  });
});
