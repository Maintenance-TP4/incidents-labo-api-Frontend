import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('API des commentaires', () => {
  it('récupère les commentaires du bon incident', async () => {
    const commentaires = [{
      id: 1,
      auteur: 'Jonathan',
      contenu: 'Poste réparé',
      dateCreation: '2026-12-10T20:00:00Z',
    }];

    const fetchSimule = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => commentaires,
    });

    vi.stubGlobal('fetch', fetchSimule);

    expect(await api.listerCommentaires(42)).toEqual(commentaires);
    expect(fetchSimule).toHaveBeenCalledWith(
      '/api/incidents/42/commentaires',
      { headers: { 'Content-Type': 'application/json' } },
    );
  });

  it('envoie un nouveau commentaire avec POST', async () => {
    const donnees = {
      auteur: 'Jonathan',
      contenu: 'Poste réparé',
    };

    const fetchSimule = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 1, ...donnees }),
    });

    vi.stubGlobal('fetch', fetchSimule);

    await api.ajouterCommentaire(42, donnees);

    expect(fetchSimule).toHaveBeenCalledWith(
      '/api/incidents/42/commentaires',
      {
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
        body: JSON.stringify(donnees),
      },
    );
  });

  it('accepte une réponse 204', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    }));

    expect(await api.listerCommentaires(42)).toEqual([]);
  });

  it('rejette une réponse dont le format est invalide', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ message: 'Format invalide' }),
    }));

    await expect(api.listerCommentaires(42))
      .rejects.toThrow('format');
  });
});
