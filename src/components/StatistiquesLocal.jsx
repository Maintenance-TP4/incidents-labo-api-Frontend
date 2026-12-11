import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Chargement, { MessageErreur } from './EtatsAffichage';

const formatHeures = new Intl.NumberFormat('fr-CA', {
  maximumFractionDigits: 2,
});

function afficherDuree(heures) {
  return heures === null
    ? 'Non disponible'
    : `${formatHeures.format(heures)} h`;
}

function afficherPoste(id, postes) {
  if (id === null) return 'Non disponible';

  const poste = postes.find((p) => p.id === id);
  return poste?.numero ?? `#${id}`;
}

export default function StatistiquesLocal({ localId, postes }) {
  const [statistiques, setStatistiques] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    let actif = true;

    api.statistiquesLocal(localId)
      .then((donnees) => {
        if (actif) setStatistiques(donnees);
      })
      .catch((e) => {
        if (actif) setErreur(e.message);
      });

    return () => { actif = false; };
  }, [localId]);

  let contenu;

  if (erreur) {
    contenu = <MessageErreur message={erreur} />;
  } else if (!statistiques) {
    contenu = <Chargement />;
  } else {
    contenu = (
      <div className="grille-indicateurs">
        <div className="indicateur-liste">
          <span>Incidents ouverts</span>
          <strong>{statistiques.incidentsOuverts}</strong>
        </div>
        <div className="indicateur-liste">
          <span>Temps moyen de résolution</span>
          <strong>
            {afficherDuree(statistiques.tempsMoyenResolutionHeures)}
          </strong>
        </div>
        <div className="indicateur-liste">
          <span>Poste le plus signalé</span>
          <strong>
            {afficherPoste(statistiques.postePlusSignaleId, postes)}
          </strong>
        </div>
      </div>
    );
  }

  return (
    <section aria-label="Statistiques des incidents">
      <div className="bandeau-liste">
        <h2>Statistiques des incidents</h2>
      </div>
      {contenu}
    </section>
  );
}
