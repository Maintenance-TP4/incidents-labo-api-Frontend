import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import StatistiquesLocal from '../components/StatistiquesLocal';
import './listes.css';

export default function ListePostes() {
  const { localId } = useParams();
  return <PostesDuLocal key={localId} localId={localId} />;
}

function PostesDuLocal({ localId }) {
  const [local, setLocal] = useState(null);
  const [postes, setPostes] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    let actif = true;
    Promise.all([api.trouverLocal(localId), api.listerPostes(localId)])
      .then(([localCharge, postesCharges]) => {
        if (actif) {
          setLocal(localCharge);
          setPostes(postesCharges);
        }
      })
      .catch((e) => { if (actif) setErreur(e.message); });
    return () => { actif = false; };
  }, [localId]);

  return (
    <section>
      <Link to="/" className="lien-retour">← Retour aux locaux</Link>
      <div className="entete-page">
        <div>
          <p className="rubrique-page">Parc informatique / Postes</p>
          <h1>{local ? `Postes — ${local.nom}` : 'Postes informatiques'}</h1>
          {local && <p className="sous-titre">{local.batiment} · État des postes du laboratoire</p>}
        </div>
        <Link className="bouton bouton--principal" to="/incidents/nouveau">+ Signaler un incident</Link>
      </div>
      {erreur ? <MessageErreur message={erreur} /> : !postes || !local ? <Chargement /> : (
        <>
          <div className="grille-indicateurs">
            <div className="indicateur-liste"><span>Total des postes</span><strong>{postes.length}</strong></div>
            <div className="indicateur-liste indicateur-liste--succes"><span>Fonctionnels</span><strong>{postes.filter((p) => p.etat === 'FONCTIONNEL').length}</strong></div>
            <div className="indicateur-liste indicateur-liste--danger"><span>Hors service</span><strong>{postes.filter((p) => p.etat === 'HORS_SERVICE').length}</strong></div>
          </div>
          <StatistiquesLocal localId={localId} postes={postes} />
          <div className="bandeau-liste"><h2>Inventaire des postes</h2></div>
          {postes.length === 0 && <p className="etat-info">Aucun poste enregistré pour ce local.</p>}
          <ul className="liste-cartes">
            {postes.map((poste) => (
              <li key={poste.id} className={`carte carte-poste${poste.etat === 'HORS_SERVICE' ? ' carte-poste--danger' : ''}`}>
                <h2>Poste {poste.numero}</h2>
                <span className={`badge${poste.etat === 'HORS_SERVICE' ? ' badge--danger' : poste.etat === 'FONCTIONNEL' ? ' badge--succes' : ''}`}>
                  {poste.etat === 'HORS_SERVICE' ? 'Hors service' : poste.etat === 'FONCTIONNEL' ? 'Fonctionnel' : poste.etat}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
