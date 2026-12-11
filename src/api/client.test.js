import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

let fetchSimule;

beforeEach(() => {
  fetchSimule = vi.fn();
  vi.stubGlobal('fetch', fetchSimule);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function reponseJson(donnees, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: vi.fn().mockResolvedValue(donnees) };
}

describe('Client API', () => {
  it.each([
    ['liste des locaux', () => api.listerLocaux(), '/api/locaux'],
    ['detail du local', () => api.trouverLocal(1), '/api/locaux/1'],
    ['liste des postes', () => api.listerPostes(), '/api/postes'],
    ['postes du local', () => api.listerPostes(2), '/api/postes?localId=2'],
    ['detail du poste', () => api.trouverPoste(3), '/api/postes/3'],
    ['liste des incidents', () => api.listerIncidents(), '/api/incidents'],
    ['detail de lincident', () => api.trouverIncident(4), '/api/incidents/4'],
  ])('recupere les donnees : %s', async (_nom, appeler, url) => {
    const donnees = [{ id: 1 }];
    fetchSimule.mockResolvedValue(reponseJson(donnees));
    expect(await appeler()).toEqual(donnees);
    expect(fetchSimule).toHaveBeenCalledWith(url, {
      headers: { 'Content-Type': 'application/json' },
    });
  });

  it.each([
    ['creation', () => api.creerIncident({ description: 'Ecran noir', priorite: 'HAUTE', posteId: 3 }), '/api/incidents', 'POST', { description: 'Ecran noir', priorite: 'HAUTE', posteId: 3 }],
    ['changement de statut', () => api.changerStatutIncident(1, 'RESOLU'), '/api/incidents/1/statut', 'PATCH', { statut: 'RESOLU' }],
    ['assignation', () => api.assignerTechnicien(1, 'Technicien A'), '/api/incidents/1/assigner', 'PATCH', { technicien: 'Technicien A' }],
  ])('envoie les donnees JSON : %s', async (_nom, appeler, url, method, corps) => {
    const donnees = { id: 1 };
    fetchSimule.mockResolvedValue(reponseJson(donnees));
    expect(await appeler()).toEqual(donnees);
    expect(fetchSimule).toHaveBeenCalledWith(url, {
      headers: { 'Content-Type': 'application/json' },
      method,
      body: JSON.stringify(corps),
    });
  });

  it('retourne null pour une reponse 204 sans lire le JSON', async () => {
    const reponse = reponseJson(null, 204);
    fetchSimule.mockResolvedValue(reponse);
    expect(await api.changerStatutIncident(1, 'RESOLU')).toBeNull();
    expect(reponse.json).not.toHaveBeenCalled();
  });

  it('lit les transitions de cet incident, de la plus récente à la plus ancienne', async () => {
    const affectation = { ancienStatut: 'OUVERT', nouveauStatut: 'ASSIGNE', dateModification: '2026-12-10T12:00:00Z' };
    const resolution = { ancienStatut: 'EN_COURS', nouveauStatut: 'RESOLU', dateModification: '2026-12-10T16:00:00Z' };
    fetchSimule.mockResolvedValue(reponseJson([affectation, resolution]));

    expect(await api.listerHistoriqueStatuts(42)).toEqual([resolution, affectation]);
    expect(fetchSimule).toHaveBeenCalledWith('/api/incidents/42/historique', {
      headers: { 'Content-Type': 'application/json' },
    });
  });

  it('accepte un historique vide si le serveur répond 204', async () => {
    fetchSimule.mockResolvedValue(reponseJson(null, 204));
    expect(await api.listerHistoriqueStatuts(42)).toEqual([]);
  });

  it('accepte le format historique retourne par le backend Spring Boot', async () => {
    const transition = {
      ancienStatut: null,
      nouveauStatut: 'OUVERT',
      dateModification: '2026-12-09T04:20:04.216865766',
    };

    fetchSimule.mockResolvedValue(reponseJson([transition]));

    expect(await api.listerHistoriqueStatuts(1)).toEqual([transition]);
  });

  it('signale une transition dont la date est illisible', async () => {
    fetchSimule.mockResolvedValue(reponseJson([
      { ancienStatut: 'OUVERT', nouveauStatut: 'ASSIGNE', dateModification: 'inconnue' },
    ]));
    await expect(api.listerHistoriqueStatuts(42)).rejects.toThrow('format');
  });

  it('utilise le message derreur fourni par le serveur', async () => {
    fetchSimule.mockResolvedValue(reponseJson({ message: 'Incident introuvable' }, 404));
    await expect(api.trouverIncident(999)).rejects.toThrow('Incident introuvable');
  });

  it('utilise le statut HTTP si le JSON ne contient pas de message', async () => {
    fetchSimule.mockResolvedValue(reponseJson({}, 500));
    await expect(api.listerIncidents()).rejects.toThrow('Erreur 500');
  });

  it('utilise le statut HTTP si le corps nest pas du JSON', async () => {
    fetchSimule.mockResolvedValue({ ok: false, status: 502, json: vi.fn().mockRejectedValue(new SyntaxError('JSON invalide')) });
    await expect(api.listerIncidents()).rejects.toThrow('Erreur 502');
  });

  it('propage les erreurs de connexion', async () => {
    fetchSimule.mockRejectedValue(new Error('Connexion impossible'));
    await expect(api.listerIncidents()).rejects.toThrow('Connexion impossible');
  });
});
