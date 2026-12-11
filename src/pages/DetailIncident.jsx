import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import CommentairesIncident from '../components/CommentairesIncident';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import HistoriqueStatuts from '../components/HistoriqueStatuts';
import { LIBELLES_STATUTS } from '../statutsIncidents';

export default function DetailIncident() {
  const { id } = useParams();
  return <FicheIncident key={id} id={id} />;
}

function FicheIncident({ id }) {
  const [incident, setIncident] = useState(null);
  const [poste, setPoste] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [erreurStatut, setErreurStatut] = useState(null);
  const [modificationEnCours, setModificationEnCours] = useState(false);

  useEffect(() => {
    let actif = true;
    async function charger() {
      try {
        const incidentCharge = await api.trouverIncident(id);
        if (!actif) return;
        setIncident(incidentCharge);
        const posteCharge = await api.trouverPoste(incidentCharge.posteId);
        if (actif) setPoste(posteCharge);
      } catch (e) {
        if (actif) setErreur(e.message);
      }
    }
    void charger();
    return () => { actif = false; };
  }, [id]);

  async function changerStatut(nouveauStatut) {
    setModificationEnCours(true);
    setErreurStatut(null);
    try {
      const miseAJour = await api.changerStatutIncident(id, nouveauStatut);
      setIncident(miseAJour ?? { ...incident, statut: nouveauStatut });
    } catch (e) {
      setErreurStatut(e.message);
    } finally {
      setModificationEnCours(false);
    }
  }

  if (erreur) return <MessageErreur message={erreur} />;
  if (!incident) return <Chargement />;

  return (
    <section>
      <Link to="/incidents" className="lien-retour">
        ← Retour aux incidents
      </Link>
      <h1>Incident #{incident.id}</h1>
      <p className="description-incident">{incident.description}</p>

      <dl className="fiche-details">
        <dt>Priorité</dt>
        <dd>{incident.priorite}</dd>
        <dt>Statut</dt>
        <dd>{incident.statut}</dd>
        <dt>Poste</dt>
        <dd>{poste ? `Poste ${poste.numero} (${poste.etat})` : '—'}</dd>
        <dt>Signalé le</dt>
        <dd>{new Date(incident.dateSignalement).toLocaleString('fr-CA')}</dd>
        <dt>Technicien assigné</dt>
        <dd>{incident.technicienAssigne || 'Aucun'}</dd>
      </dl>

      <div className="actions-statut">
        <p>Changer le statut :</p>
        {Object.keys(LIBELLES_STATUTS).map((statut) => (
          <button
            key={statut}
            className="bouton"
            disabled={modificationEnCours || statut === incident.statut}
            onClick={() => changerStatut(statut)}
          >
            {statut}
          </button>
        ))}
      </div>
      {erreurStatut && <MessageErreur message={erreurStatut} />}

      <section aria-labelledby="titre-historique">
        <h2 id="titre-historique">Historique des statuts</h2>
        {/* Quand le statut change, React remonte ce composant et relit le journal du serveur. */}
        <HistoriqueStatuts key={incident.statut} incidentId={id} />
      </section>
      <section aria-labelledby="titre-commentaires">
        <h2 id="titre-commentaires">Commentaires</h2>
        <CommentairesIncident key={id} incidentId={id} />
      </section>
    </section>
  );
}
