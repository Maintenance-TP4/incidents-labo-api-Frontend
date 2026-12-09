export default function Chargement() {
  return (
    <div className="etat-info etat-chargement" role="status">
      <span className="indicateur-chargement" aria-hidden="true" />
      Chargement des données…
    </div>
  );
}

export function MessageErreur({ message }) {
  return (
    <div className="etat-erreur" role="alert">
      <strong>Impossible de terminer l'opération.</strong>
      <span>{message}</span>
    </div>
  );
}
