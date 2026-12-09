import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';
import { FILTRES_INITIAUX, parametresFiltres, periodeInvalide } from '../pages/filtresIncidents';

afterEach(() => vi.unstubAllGlobals());

function simulerReponse(donnees, status = 200) {
  const fetchSimule = vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => donnees });
  vi.stubGlobal('fetch', fetchSimule);
  return fetchSimule;
}

describe('API de filtrage', () => {
  it('omet les filtres vides et conserve la route initiale', async () => {
    const fetchSimule = simulerReponse([]);
    expect(parametresFiltres(FILTRES_INITIAUX)).toEqual({});
    await api.listerIncidents({ ...parametresFiltres(FILTRES_INITIAUX), localId: null, recherche: '', dateFin: undefined });
    expect(fetchSimule).toHaveBeenCalledWith('/api/incidents', expect.any(Object));
  });

  it('encode tous les critères et les caractères spéciaux', async () => {
    const fetchSimule = simulerReponse([{ id: 1 }]);
    const filtres = { ...FILTRES_INITIAUX, local: '2', statut: 'OUVERT', priorite: 'HAUTE', dateDebut: '2026-12-01', dateFin: '2026-12-09', recherche: '  Écran & souris  ' };
    expect(await api.listerIncidents(parametresFiltres(filtres))).toEqual([{ id: 1 }]);
    const url = new URL(fetchSimule.mock.calls[0][0], 'http://localhost');
    expect(url.pathname).toBe('/api/incidents');
    expect(Object.fromEntries(url.searchParams)).toEqual({ localId: '2', statut: 'OUVERT', priorite: 'HAUTE', dateDebut: '2026-12-01', dateFin: '2026-12-09', recherche: 'Écran & souris' });
  });

  it('ignore la recherche composée uniquement despaces', () => {
    expect(parametresFiltres({ ...FILTRES_INITIAUX, recherche: '   ' })).toEqual({});
  });

  it('valide les périodes partielles, égales ou inversées', () => {
    expect(periodeInvalide({ dateDebut: '2026-12-01', dateFin: '' })).toBe(false);
    expect(periodeInvalide({ dateDebut: '2026-12-01', dateFin: '2026-12-01' })).toBe(false);
    expect(periodeInvalide({ dateDebut: '2026-12-02', dateFin: '2026-12-01' })).toBe(true);
  });

  it('propage le message erreur du backend Java', async () => {
    simulerReponse({ erreur: 'Priorité invalide' }, 400);
    await expect(api.listerIncidents({ priorite: 'INVALIDE' })).rejects.toThrow('Priorité invalide');
  });
});
