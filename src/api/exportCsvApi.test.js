import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

let fetchSimule;

beforeEach(() => {
  fetchSimule = vi.fn();
  vi.stubGlobal('fetch', fetchSimule);
});

afterEach(() => vi.unstubAllGlobals());

function reponseCsv() {
  return new Response('id;description\r\n1;Écran noir\r\n', {
    headers: { 'Content-Type': 'text/csv;charset=UTF-8' },
  });
}

describe('Export CSV API', () => {
  it('récupère le fichier CSV complet sous forme de Blob', async () => {
    fetchSimule.mockResolvedValue(reponseCsv());
    const fichier = await api.exporterIncidents();
    expect(fetchSimule).toHaveBeenCalledWith('/api/incidents/export', {
      headers: { Accept: 'text/csv, application/json' },
    });
    expect(fichier).toBeInstanceOf(Blob);
    expect(await fichier.text()).toContain('Écran noir');
  });

  it('encode tous les filtres et ignore les valeurs vides', async () => {
    fetchSimule.mockResolvedValue(reponseCsv());
    await api.exporterIncidents({ localId: '1', priorite: 'HAUTE', statut: 'OUVERT',
      dateDebut: '2026-12-01', dateFin: '2026-12-09', recherche: 'écran & souris',
      vide: '', nul: null, absent: undefined });
    expect(fetchSimule).toHaveBeenCalledWith(
      '/api/incidents/export?localId=1&priorite=HAUTE&statut=OUVERT&dateDebut=2026-12-01&dateFin=2026-12-09&recherche=%C3%A9cran+%26+souris',
      { headers: { Accept: 'text/csv, application/json' } },
    );
  });

  it('propage le message d’erreur du serveur', async () => {
    fetchSimule.mockResolvedValue(new Response(JSON.stringify({ message: 'Période invalide' }), {
      status: 400, headers: { 'Content-Type': 'application/json' },
    }));
    await expect(api.exporterIncidents()).rejects.toThrow('Période invalide');
  });

  it('refuse une réponse HTML au lieu du CSV', async () => {
    fetchSimule.mockResolvedValue(new Response('<html></html>', {
      headers: { 'Content-Type': 'text/html' },
    }));
    await expect(api.exporterIncidents()).rejects.toThrow('Le serveur n’a pas retourné un fichier CSV.');
  });

  it('propage une erreur réseau', async () => {
    fetchSimule.mockRejectedValue(new Error('Connexion impossible'));
    await expect(api.exporterIncidents()).rejects.toThrow('Connexion impossible');
  });
});
