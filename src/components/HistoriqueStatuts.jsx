import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { LIBELLES_STATUTS } from '../statutsIncidents';
import Chargement, { MessageErreur } from './EtatsAffichage';
import '../pages/listes.css';

export default function HistoriqueStatuts({ incidentId }) {
  const [transitions, setTransitions] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    let actif = true;
    api.listerHistoriqueStatuts(incidentId)
      .then((donnees) => { if (actif) setTransitions(donnees); })
      .catch((e) => { if (actif) setErreur(e.message); });
    return () => { actif = false; };
  }, [incidentId]);

  if (erreur) return <MessageErreur message={`Historique indisponible. ${erreur}`} />;
  if (transitions === null) return <Chargement />;
  if (transitions.length === 0) return <p>Aucun changement de statut pour cet incident.</p>;

  return (
    <div className="tableau-conteneur">
      <table className="tableau-incidents" aria-label="Historique des statuts">
        <thead>
          <tr>
            <th scope="col">Date et heure</th>
            <th scope="col">Ancien statut</th>
            <th scope="col">Nouveau statut</th>
          </tr>
        </thead>
        <tbody>
          {transitions.map(({ id, ancienStatut, nouveauStatut, dateModification }, index) => (
            <tr key={id ?? `${dateModification}-${index}`}>
              <td><time dateTime={dateModification}>{new Date(dateModification).toLocaleString('fr-CA')}</time></td>
              <td>{LIBELLES_STATUTS[ancienStatut] ?? ancienStatut ?? '—'}</td>
              <td>{LIBELLES_STATUTS[nouveauStatut] ?? nouveauStatut}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
