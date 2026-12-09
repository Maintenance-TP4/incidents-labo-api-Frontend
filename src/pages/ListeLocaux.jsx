import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import './listes.css';

export default function ListeLocaux() {
  const [locaux, setLocaux] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    let actif = true;
    api.listerLocaux()
      .then((donnees) => { if (actif) setLocaux(donnees); })
      .catch((e) => { if (actif) setErreur(e.message); });
    return () => { actif = false; };
  }, []);

  return (
    <section>
      <div className="entete-page">
        <div>
          <p className="rubrique-page">Parc informatique</p>
          <h1>Locaux informatiques</h1>
          <p className="sous-titre">Sélectionnez un local pour consulter ses postes informatiques.</p>
        </div>
        <Link className="bouton bouton--principal" to="/incidents/nouveau">
          + Signaler un incident
        </Link>
      </div>
      {erreur ? <MessageErreur message={erreur} /> : !locaux ? <Chargement /> : (
        <>
          <div className="bandeau-liste">
            <h2>Laboratoires du département</h2>
            <span className="badge">{locaux.length} local(aux)</span>
          </div>
          {locaux.length === 0 && <p className="etat-info">Aucun local enregistré.</p>}
          <ul className="liste-cartes">
            {locaux.map((local) => (
              <li key={local.id} className="carte carte-local">
                <Link to={`/locaux/${local.id}/postes`}>
                  <div className="carte-local__haut">
                    <span className="icone-local" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="13" rx="2" />
                        <path d="M12 17v4M8 21h8" />
                      </svg>
                    </span>
                    <span className="badge">Laboratoire</span>
                  </div>
                  <h2>{local.nom}</h2>
                  <p className="etat-info">{local.batiment}</p>
                  <span className="carte-local__action">Consulter les postes <span aria-hidden="true">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
