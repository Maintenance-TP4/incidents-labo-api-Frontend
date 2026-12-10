import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import './listes.css';
import { FILTRES_INITIAUX, parametresFiltres, periodeInvalide } from './filtresIncidents';

const LIBELLES_STATUTS = {
  OUVERT: 'Ouvert', ASSIGNE: 'Assigné', EN_COURS: 'En cours', RESOLU: 'Résolu', FERME: 'Fermé',
};
const LIBELLES_PRIORITES = { HAUTE: 'Haute', MOYENNE: 'Moyenne', BASSE: 'Basse' };

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [locaux, setLocaux] = useState(null);
  const [locauxParPoste, setLocauxParPoste] = useState(new Map());
  const [filtres, setFiltres] = useState(FILTRES_INITIAUX);
  const [reponse, setReponse] = useState(null);
  const [exportEnCours, setExportEnCours] = useState(false);
  const [erreurExport, setErreurExport] = useState(null);

  useEffect(() => {
    let actif = true;
    async function charger() {
      try {
        const locauxCharges = await api.listerLocaux();
        const postesParLocal = await Promise.all(
          locauxCharges.map((local) => api.listerPostes(local.id)),
        );
        const correspondances = new Map();
        locauxCharges.forEach((local, index) => {
          postesParLocal[index].forEach((poste) => {
            correspondances.set(String(poste.id), local);
          });
        });
        if (actif) {
          setLocaux(locauxCharges);
          setLocauxParPoste(correspondances);
        }
      } catch (e) {
        if (actif) setErreur(e.message);
      }
    }
    charger();
    return () => { actif = false; };
  }, []);

  const parametres = useMemo(() => parametresFiltres(filtres), [filtres]);
  const datesInvalides = periodeInvalide(filtres);

  useEffect(() => {
    if (datesInvalides) return;
    let actif = true;
    api.listerIncidents(parametres)
      .then((donnees) => {
        if (!actif) return;
        // Les indicateurs représentent tous les incidents, pas seulement le résultat filtré.
        if (Object.keys(parametres).length === 0) setIncidents(donnees);
        setReponse({ parametres, incidents: donnees });
      })
      .catch((e) => {
        if (actif) setReponse({ parametres, erreur: e.message });
      });
    return () => { actif = false; };
  }, [parametres, datesInvalides]);

  // Ignore les résultats des requêtes précédentes quand les critères changent.
  const reponseCourante = reponse?.parametres === parametres ? reponse : null;
  const incidentsFiltres = reponseCourante?.incidents ?? [];
  const erreurFiltres = reponseCourante?.erreur;
  const chargementFiltres = !datesInvalides && !reponseCourante;
  const erreurInitiale = erreur || (!incidents && erreurFiltres);

  function modifierFiltre(nom, valeur) {
    setFiltres((precedents) => ({ ...precedents, [nom]: valeur }));
  }

  async function exporterCsv() {
    setExportEnCours(true);
    setErreurExport(null);
    try {
      const fichier = await api.exporterIncidents(parametres);
      const lien = document.createElement('a');
      const url = URL.createObjectURL(fichier);
      try {
        lien.href = url;
        lien.download = 'incidents.csv';
        document.body.appendChild(lien);
        lien.click();
      } finally {
        lien.remove();
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      setErreurExport(e.message || 'Impossible de télécharger le fichier CSV.');
    } finally {
      setExportEnCours(false);
    }
  }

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
      {erreurInitiale ? <MessageErreur message={erreurInitiale} /> : !incidents || !locaux ? <Chargement /> : (
        <>
          <div className="grille-indicateurs">
            <div className="indicateur-liste"><span>Total des incidents</span><strong>{incidents.length}</strong></div>
            <div className="indicateur-liste"><span>Ouverts</span><strong>{incidents.filter((i)=> i.statut === 'OUVERT').length}</strong></div>
            <div className="indicateur-liste indicateur-liste--succes"><span>Résolus ou fermés</span><strong>{incidents.filter((i) => i.statut === 'RESOLU' || i.statut === 'FERME').length}</strong></div>
          </div>
          <div className="barre-filtres">
            <label>Recherche
              <input type="search" placeholder="Description de l’incident"
                value={filtres.recherche} onChange={(e) => modifierFiltre('recherche', e.target.value)} />
            </label>
            <label>Local
              <select value={filtres.local} onChange={(e) => modifierFiltre('local', e.target.value)}>
                <option value="">Tous les locaux</option>
                {locaux.map((local) => <option key={local.id} value={local.id}>{local.nom}</option>)}
              </select>
            </label>
            <label>Statut
              <select value={filtres.statut} onChange={(e) => modifierFiltre('statut', e.target.value)}>
                <option value="TOUS">Tous</option>
                {Object.entries(LIBELLES_STATUTS).map(([valeur, libelle]) => <option key={valeur} value={valeur}>{libelle}</option>)}
              </select>
            </label>
            <label>Priorité
              <select value={filtres.priorite} onChange={(e) => modifierFiltre('priorite', e.target.value)}>
                <option value="TOUTES">Toutes</option>
                {Object.entries(LIBELLES_PRIORITES).map(([valeur, libelle]) => <option key={valeur} value={valeur}>{libelle}</option>)}
              </select>
            </label>
            <label>Date de début
              <input type="date" value={filtres.dateDebut}
                onChange={(e) => modifierFiltre('dateDebut', e.target.value)} />
            </label>
            <label>Date de fin
              <input type="date" value={filtres.dateFin}
                onChange={(e) => modifierFiltre('dateFin', e.target.value)} />
            </label>
            <button type="button" className="bouton" onClick={() => setFiltres(FILTRES_INITIAUX)}>
              Réinitialiser
            </button>
          </div>
          {datesInvalides && <MessageErreur message="La date de début doit précéder ou être égale à la date de fin." />}
          <div className="bandeau-liste">
            <h2>Liste des incidents</h2>
            <div className="actions-liste">
              <span className="badge" aria-live="polite">{chargementFiltres ? 'Recherche…' : datesInvalides || erreurFiltres ? '—' : `${incidentsFiltres.length} résultat(s)`}</span>
              <button type="button" className="bouton bouton--principal"
                onClick={exporterCsv}
                disabled={exportEnCours || datesInvalides || chargementFiltres || Boolean(erreurFiltres)}
                aria-busy={exportEnCours}>
                {exportEnCours ? 'Exportation…' : 'Exporter CSV'}
              </button>
            </div>
          </div>
          {erreurExport && <MessageErreur message={erreurExport} />}
          {datesInvalides ? null : erreurFiltres ? (
            <MessageErreur message={erreurFiltres} />
          ) : chargementFiltres ? <Chargement /> : incidentsFiltres.length === 0 ? (
            <p className="etat-info">Aucun incident ne correspond aux filtres sélectionnés.</p>
          ) : (
            <div className="tableau-conteneur">
              <table className="tableau-incidents">
                <thead><tr><th scope="col">Nº</th><th scope="col">Description</th><th scope="col">Local</th><th scope="col">Date</th><th scope="col">Priorité</th><th scope="col">Statut</th><th scope="col">Détail</th></tr></thead>
                <tbody>
                  {incidentsFiltres.map((incident) => (
                    <tr key={incident.id}>
                      <td>#{incident.id}</td>
                      <td><Link className="lien-incident" to={`/incidents/${incident.id}`}>{incident.description}</Link></td>
                      <td>{locauxParPoste.get(String(incident.posteId))?.nom ?? '—'}</td>
                      <td>{incident.dateSignalement?.slice(0, 10) || '—'}</td>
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
