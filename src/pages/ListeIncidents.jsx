import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import './listes.css';

const LIBELLES_STATUTS = {
  OUVERT: 'Ouvert', ASSIGNE: 'Assigné', EN_COURS: 'En cours', RESOLU: 'Résolu', FERME: 'Fermé',
};
const LIBELLES_PRIORITES = { HAUTE: 'Haute', MOYENNE: 'Moyenne', BASSE: 'Basse' };

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [filtreStatut, setFiltreStatut] = useState('TOUS');
  const [filtrePriorite, setFiltrePriorite] = useState('TOUTES');

  useEffect(() => {
    let actif = true;
    api.listerIncidents()
      .then((donnees) => { if (actif) setIncidents(donnees); })
      .catch((e) => { if (actif) setErreur(e.message); });
    return () => { actif = false; };
  }, []);

  const incidentsFiltres = useMemo(() => {
    if (!incidents) return [];
    return incidents.filter((incident) => {
      const okStatut = filtreStatut === 'TOUS' || incident.statut === filtreStatut;
      const okPriorite = filtrePriorite === 'TOUTES' || incident.priorite === filtrePriorite;
      return okStatut && okPriorite;
    });
  }, [incidents, filtreStatut, filtrePriorite]);

  return (
    <section>
      <div className="entete-page">
        <div>
          <p className="rubrique-page">Maintenance / Signalements</p>
          <h1>Suivi des incidents</h1>
          <p className="sous-titre">Consultez les problèmes signalés et leur état de résolution.</p>
        </div>
        <Link className="bouton bouton--principal" to="/incidents/nouveau">+ Signaler un incident</Link>
      </div>
      {erreur ? <MessageErreur message={erreur} /> : !incidents ? <Chargement /> : (
        <>
          <div className="grille-indicateurs">
            <div className="indicateur-liste"><span>Total des incidents</span><strong>{incidents.length}</strong></div>
            <div className="indicateur-liste"><span>Ouverts</span><strong>{incidents.filter((i) => i.statut === 'OUVERT').length}</strong></div>
            <div className="indicateur-liste indicateur-liste--succes"><span>Résolus ou fermés</span><strong>{incidents.filter((i) => i.statut === 'RESOLU' || i.statut === 'FERME').length}</strong></div>
          </div>
          <div className="barre-filtres">
            <label>Statut
              <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
                <option value="TOUS">Tous</option>
                {Object.entries(LIBELLES_STATUTS).map(([valeur, libelle]) => <option key={valeur} value={valeur}>{libelle}</option>)}
              </select>
            </label>
            <label>Priorité
              <select value={filtrePriorite} onChange={(e) => setFiltrePriorite(e.target.value)}>
                <option value="TOUTES">Toutes</option>
                {Object.entries(LIBELLES_PRIORITES).map(([valeur, libelle]) => <option key={valeur} value={valeur}>{libelle}</option>)}
              </select>
            </label>
          </div>
          <div className="bandeau-liste">
            <h2>Liste des incidents</h2>
            <span className="badge" aria-live="polite">{incidentsFiltres.length} résultat(s)</span>
          </div>
          {incidentsFiltres.length === 0 ? (
            <p className="etat-info">Aucun incident ne correspond aux filtres sélectionnés.</p>
          ) : (
            <div className="tableau-conteneur">
              <table className="tableau-incidents">
                <thead><tr><th scope="col">Nº</th><th scope="col">Description</th><th scope="col">Priorité</th><th scope="col">Statut</th><th scope="col">Détail</th></tr></thead>
                <tbody>
                  {incidentsFiltres.map((incident) => (
                    <tr key={incident.id}>
                      <td>#{incident.id}</td>
                      <td><Link className="lien-incident" to={`/incidents/${incident.id}`}>{incident.description}</Link></td>
                      <td><span className={`badge badge--priorite-${incident.priorite?.toLowerCase()}`}>{LIBELLES_PRIORITES[incident.priorite] || incident.priorite}</span></td>
                      <td><span className="badge">{LIBELLES_STATUTS[incident.statut] || incident.statut}</span></td>
                      <td><Link className="bouton" to={`/incidents/${incident.id}`} aria-label={`Consulter l’incident ${incident.id}`}>Consulter</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
