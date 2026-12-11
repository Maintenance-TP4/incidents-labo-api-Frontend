const BASE_URL = '/api';

async function traiterReponse(reponse) {
  if (!reponse.ok) {
    let message = `Erreur ${reponse.status}`;
    try {
      const corps = await reponse.json();
      message = corps.message || corps.erreur || message;
    } catch {
      
    }
    throw new Error(message);
  }
  if (reponse.status === 204) {
    return null;
  }
  return reponse.json();
}

async function appel(chemin, options = {}) {
  const reponse = await fetch(`${BASE_URL}${chemin}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return traiterReponse(reponse);
}

// Les deux endpoints utilisent les mêmes critères et le même encodage.
function cheminAvecFiltres(chemin, filtres) {
  const parametres = new URLSearchParams();
  Object.entries(filtres).forEach(([nom, valeur]) => {
    if (valeur !== undefined && valeur !== null && valeur !== '') {
      parametres.set(nom, String(valeur));
    }
  });
  const query = parametres.toString();
  return query ? `${chemin}?${query}` : chemin;
}

function transitionValide(transition) {
  return transition != null
    && (transition.ancienStatut === null || typeof transition.ancienStatut === 'string')
    && typeof transition.nouveauStatut === 'string'
    && typeof transition.dateModification === 'string'
    && Number.isFinite(Date.parse(transition.dateModification));
}

function statistiquesValides(statistiques) {
  if (!statistiques || typeof statistiques !== 'object') {
    return false;
  }

  const { incidentsOuverts, tempsMoyenResolutionHeures, postePlusSignaleId } = statistiques;

  return Number.isInteger(incidentsOuverts)
    && incidentsOuverts >= 0
    && (tempsMoyenResolutionHeures === null
      || (Number.isFinite(tempsMoyenResolutionHeures)
        && tempsMoyenResolutionHeures >= 0))
    && (postePlusSignaleId === null
      || (Number.isInteger(postePlusSignaleId)
        && postePlusSignaleId > 0));
}

export const api = {
  // Locaux
  listerLocaux: () => appel('/locaux'),
  trouverLocal: (id) => appel(`/locaux/${id}`),

  statistiquesLocal: async (id) => {
    const statistiques = await appel(
      `/locaux/${encodeURIComponent(id)}/statistiques`
    );

    if (!statistiquesValides(statistiques)) {
      throw new Error('Le format des statistiques est invalide.');
    }

    return statistiques;
  },

  // Postes
  listerPostes: (localId) => appel(localId ? `/postes?localId=${localId}` : '/postes'),
  trouverPoste: (id) => appel(`/postes/${id}`),

  // Incidents
  listerIncidents: (filtres = {}) => appel(cheminAvecFiltres('/incidents', filtres)),
  exporterIncidents: async (filtres = {}) => {
    const chemin = cheminAvecFiltres('/incidents/export', filtres);
    const reponse = await fetch(`${BASE_URL}${chemin}`, {
      headers: { Accept: 'text/csv, application/json' },
    });
    if (!reponse.ok) return traiterReponse(reponse);
    const type = reponse.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    if (type !== 'text/csv') throw new Error('Le serveur n’a pas retourné un fichier CSV.');
    return reponse.blob();
  },
  trouverIncident: (id) => appel(`/incidents/${id}`),
  listerCommentaires: async (id) => {
    const commentaires = await appel(
      `/incidents/${encodeURIComponent(id)}/commentaires`
    );

    if (commentaires === null) return [];

    if (!Array.isArray(commentaires)) {
      throw new Error('Le format des commentaires est invalide.');
    }

    return commentaires;
  },
  ajouterCommentaire: (id, donnees) =>
    appel(`/incidents/${encodeURIComponent(id)}/commentaires`, {
      method: 'POST',
      body: JSON.stringify(donnees),
    }),
  listerHistoriqueStatuts: async (id) => {
    const transitions = await appel(`/incidents/${encodeURIComponent(id)}/historique`);
    if (transitions === null) return [];
    if (!Array.isArray(transitions) || !transitions.every(transitionValide)) {
      throw new Error('Le format des changements de statut reçus est invalide.');
    }
    return transitions.toSorted((a, b) => Date.parse(b.dateModification) - Date.parse(a.dateModification));
  },
  creerIncident: (donnees) =>
    appel('/incidents', { method: 'POST', body: JSON.stringify(donnees) }),
  changerStatutIncident: (id, statut) =>
    appel(`/incidents/${id}/statut`, { method: 'PATCH', body: JSON.stringify({ statut }) }),
  assignerTechnicien: (id, technicien) =>
    appel(`/incidents/${id}/assigner`, { method: 'PATCH', body: JSON.stringify({ technicien }) }),
};
