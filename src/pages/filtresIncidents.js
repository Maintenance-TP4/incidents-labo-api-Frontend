export const FILTRES_INITIAUX = {
  recherche: '', local: '', statut: 'TOUS', priorite: 'TOUTES', dateDebut: '', dateFin: '',
};

function normaliser(texte) {
  return String(texte ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function periodeInvalide({ dateDebut, dateFin }) {
  return Boolean(dateDebut && dateFin && dateDebut > dateFin);
}

export function filtrerIncidents(incidents, filtres, locauxParPoste) {
  if (periodeInvalide(filtres)) return [];
  const recherche = normaliser(filtres.recherche);
  return incidents.filter((incident) => {
    const local = locauxParPoste.get(String(incident.posteId));
    const date = String(incident.dateSignalement ?? '').slice(0, 10);
    return (!recherche || normaliser(incident.description).includes(recherche))
      && (!filtres.local || String(local?.id) === filtres.local)
      && (filtres.statut === 'TOUS' || incident.statut === filtres.statut)
      && (filtres.priorite === 'TOUTES' || incident.priorite === filtres.priorite)
      && (!filtres.dateDebut || (date && date >= filtres.dateDebut))
      && (!filtres.dateFin || (date && date <= filtres.dateFin));
  });
}
