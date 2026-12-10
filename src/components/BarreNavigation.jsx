import { Link, useLocation } from 'react-router-dom';

function Icone({ nom }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className="icone-navigation">
      {nom === 'logo' && <><rect x="3" y="3" width="18" height="13" rx="2" /><path d="M8 21h8m-4-5v5m-4-12 3 3 5-5" /></>}
      {nom === 'locaux' && <><rect x="3" y="3" width="18" height="13" rx="2" /><path d="M8 21h8m-4-5v5" /></>}
      {nom === 'incidents' && <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></>}
      {nom === 'nouveau' && <><circle cx="12" cy="12" r="9" /><path d="M12 8v8m-4-4h8" /></>}
    </svg>
  );
}

const liens = [
  { chemin: '/', libelle: 'Locaux et postes', icone: 'locaux' },
  { chemin: '/incidents', libelle: 'Incidents', icone: 'incidents' },
  { chemin: '/incidents/nouveau', libelle: 'Signaler un incident', icone: 'nouveau' },
];

export default function BarreNavigation() {
  const { pathname } = useLocation();
  const cheminActif = pathname === '/incidents/nouveau'
    ? '/incidents/nouveau'
    : pathname.startsWith('/incidents') ? '/incidents' : '/';

  return (
    <header className="barre-navigation">
      <Link to="/" className="barre-navigation__marque">
        <span className="barre-navigation__logo"><Icone nom="logo" /></span>
        <span><strong>LabFix</strong><small>Maintenance informatique</small></span>
      </Link>
      <p className="barre-navigation__rubrique">ESPACE DE TRAVAIL</p>
      <nav aria-label="Navigation principale">
        {liens.map(({ chemin, libelle, icone }) => (
          <Link key={chemin} to={chemin}
            className={chemin === cheminActif ? 'active' : undefined}
            aria-current={chemin === cheminActif ? 'location' : undefined}>
            <Icone nom={icone} />
            <span>{libelle}</span>
          </Link>
        ))}
      </nav>
      <div className="barre-navigation__pied">
        <span>Cégep Marie-Victorin</span>
        <small>Gestion des laboratoires</small>
      </div>
    </header>
  );
}
