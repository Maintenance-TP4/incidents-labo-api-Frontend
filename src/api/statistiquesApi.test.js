import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

afterEach(() => {
  vi.unstubAllGlobals();
});

const statistiques = {
  incidentsOuverts: 4,
  tempsMoyenResolutionHeures: 2.5,
  postePlusSignaleId: 3,
};

function simulerReponse(donnees) {
  const fetchSimule = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => donnees,
  });

  vi.stubGlobal('fetch', fetchSimule);
  return fetchSimule;
}

describe('API des statistiques', () => {
  it('appelle le bon endpoint', async () => {
    const fetchSimule = simulerReponse(statistiques);

    expect(await api.statistiquesLocal(1)).toEqual(statistiques);

    expect(fetchSimule).toHaveBeenCalledWith(
      '/api/locaux/1/statistiques',
      { headers: { 'Content-Type': 'application/json' } },
    );
  });

  it('accepte les statistiques non disponibles', async () => {
    const donnees = {
      incidentsOuverts: 0,
      tempsMoyenResolutionHeures: null,
      postePlusSignaleId: null,
    };

    simulerReponse(donnees);

    expect(await api.statistiquesLocal(1)).toEqual(donnees);
  });

  it.each([
    null,
    { ...statistiques, incidentsOuverts: -1 },
    { ...statistiques, tempsMoyenResolutionHeures: -2 },
    { ...statistiques, postePlusSignaleId: '3' },
  ])('rejette les statistiques invalides : %j', async (donnees) => {
    simulerReponse(donnees);

    await expect(api.statistiquesLocal(1))
      .rejects.toThrow('format');
  });

  it('transmet une erreur HTTP', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ message: 'Local introuvable' }),
    }));

    await expect(api.statistiquesLocal(99))
      .rejects.toThrow('Local introuvable');
  });
});
