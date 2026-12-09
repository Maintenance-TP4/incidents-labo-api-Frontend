export const FILTRES_INITIAUX = {
  recherche: '', local: '', statut: 'TOUS', priorite: 'TOUTES', dateDebut: '', dateFin: '',
};

export function periodeInvalide({ dateDebut, dateFin }) {
  return Boolean(dateDebut && dateFin && dateDebut > dateFin);
}

// Convertit les valeurs de l'interface en paramètres de l'API REST.
export function parametresFiltres(filtres) {
  const parametres = {};
  if (filtres.local) parametres.localId = filtres.local;
  if (filtres.statut !== 'TOUS') parametres.statut = filtres.statut;
  if (filtres.priorite !== 'TOUTES') parametres.priorite = filtres.priorite;
  if (filtres.dateDebut) parametres.dateDebut = filtres.dateDebut;
  if (filtres.dateFin) parametres.dateFin = filtres.dateFin;
  const recherche = filtres.recherche.trim();
  if (recherche) parametres.recherche = recherche;
  return parametres;
}
