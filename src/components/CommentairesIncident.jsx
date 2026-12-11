import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Chargement, { MessageErreur } from './EtatsAffichage';

export default function CommentairesIncident({ incidentId }) {
  const [commentaires, setCommentaires] = useState(null);
  const [auteur, setAuteur] = useState('');
  const [contenu, setContenu] = useState('');
  const [erreurLecture, setErreurLecture] = useState(null);
  const [erreurEnvoi, setErreurEnvoi] = useState(null);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [actualisation, setActualisation] = useState(0);

  useEffect(() => {
    let actif = true;

    api.listerCommentaires(incidentId)
      .then((donnees) => {
        if (actif) setCommentaires(donnees);
      })
      .catch((e) => {
        if (actif) setErreurLecture(e.message);
      });

    return () => {
      actif = false;
    };
  }, [incidentId, actualisation]);

  async function envoyerCommentaire(event) {
    event.preventDefault();

    if (!auteur.trim() || !contenu.trim() || envoiEnCours) {
      return;
    }

    setEnvoiEnCours(true);
    setErreurEnvoi(null);

    try {
      await api.ajouterCommentaire(incidentId, {
        auteur: auteur.trim(),
        contenu: contenu.trim(),
      });

      setContenu('');
      setCommentaires(null);
      setErreurLecture(null);
      setActualisation((valeur) => valeur + 1);
    } catch (e) {
      setErreurEnvoi(e.message);
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <>
      {erreurLecture ? (
        <MessageErreur message={erreurLecture} />
      ) : commentaires === null ? (
        <Chargement />
      ) : commentaires.length === 0 ? (
        <p>Aucun commentaire pour cet incident.</p>
      ) : (
        commentaires.map((commentaire) => (
          <article key={commentaire.id}>
            <strong>{commentaire.auteur}</strong>
            <p>{commentaire.contenu}</p>
            <time dateTime={commentaire.dateCreation}>
              {new Date(commentaire.dateCreation)
                .toLocaleString('fr-CA')}
            </time>
            <hr />
          </article>
        ))
      )}

      <form onSubmit={envoyerCommentaire}>
        <div>
          <label htmlFor="auteur-commentaire">Votre nom</label>
          <input
            id="auteur-commentaire"
            value={auteur}
            onChange={(e) => setAuteur(e.target.value)}
            disabled={envoiEnCours}
            required
          />
        </div>

        <div>
          <label htmlFor="contenu-commentaire">
            Nouveau commentaire
          </label>
          <textarea
            id="contenu-commentaire"
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
            rows={4}
            disabled={envoiEnCours}
            required
          />
        </div>

        {erreurEnvoi && (
          <MessageErreur message={erreurEnvoi} />
        )}

        <button
          type="submit"
          className="bouton"
          disabled={
            envoiEnCours ||
            !auteur.trim() ||
            !contenu.trim()
          }
        >
          {envoiEnCours
            ? 'Envoi en cours...'
            : 'Ajouter le commentaire'}
        </button>
      </form>
    </>
  );
}
