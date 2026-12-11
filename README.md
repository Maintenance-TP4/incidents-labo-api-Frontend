# LabFix — Frontend

![CI Frontend](https://github.com/Maintenance-TP4/incidents-labo-api-Frontend/actions/workflows/ci.yml/badge.svg?branch=main)

LabFix est une application de gestion des incidents informatiques
dans les laboratoires du Cégep Marie-Victorin.

Elle permet aux étudiants de signaler des problèmes informatiques
et aux techniciens de suivre les incidents jusqu'à leur résolution.

Projet réalisé dans le cadre du cours 420-515 — Maintenance logiciel.

## Technologies utilisées

- React
- JavaScript
- Vite
- React Router
- CSS
- Vitest
- Testing Library
- Oxlint
- GitHub Actions
- SonarQube Cloud (SonarCloud)
- Docker
- Nginx
- Trivy
- GitHub Container Registry (GHCR)

## Architecture

Le projet est séparé en deux dépôts indépendants :

- Frontend : application React.
- Backend : API REST Spring Boot avec Java 25.

[Dépôt backend](https://github.com/Maintenance-TP4/incidents-labo-api-Backend)

En développement, Vite redirige les requêtes `/api`
vers le backend sur le port 8080.

En production, Nginx sert les fichiers statiques du frontend.
L'Ingress Kubernetes doit assurer le routage des requêtes API
vers le service backend.

## Fonctionnalités

- Consultation des locaux informatiques.
- Consultation des postes d'un local.
- Affichage des postes fonctionnels et hors service.
- Consultation des incidents.
- Recherche des incidents par description.
- Filtrage avancé par local, statut, priorité et plage de dates.
- Combinaison et réinitialisation des critères de filtrage.
- Export CSV de tous les incidents ou des résultats filtrés.
- Signalement d'un incident.
- Consultation du détail d'un incident.
- Suivi et changement du statut d'un incident.

Le filtrage avancé et l'export CSV sont intégrés au frontend sur `develop`
et sont destinés à la version 1.1.0. Leur utilisation nécessite une version
compatible du backend. La version stable publiée v1.0.0 correspond au socle
frontend, avant l'ajout de ces deux fonctionnalités avancées.

### Filtrage avancé des incidents

Dans la page `/incidents`, l'utilisateur peut combiner les critères suivants :

| Critère | Description |
|---|---|
| Recherche | Recherche par description de l'incident |
| Local | Sélection d'un laboratoire |
| Statut | Sélection du statut de l'incident |
| Priorité | Sélection du niveau de priorité |
| Date de début | Borne inférieure de la période |
| Date de fin | Borne supérieure de la période |

Les critères sont transmis au backend, qui retourne les incidents correspondants.
Les dates utilisent le format `AAAA-MM-JJ`. Une plage de dates invalide est
signalée à l'utilisateur. Le bouton Réinitialiser efface les critères.
Le nombre de résultats correspond à la liste filtrée, tandis que les indicateurs
globaux restent basés sur l'ensemble des incidents.

Exemples de requêtes :

```http
GET /api/incidents?priorite=HAUTE
GET /api/incidents?localId=1&priorite=HAUTE&statut=OUVERT
GET /api/incidents?recherche=ecran
GET /api/incidents?dateDebut=2026-12-01&dateFin=2026-12-09
```

### Export CSV

Le bouton **Exporter CSV**, situé à côté du nombre de résultats, télécharge
le fichier `incidents.csv` généré par le backend.

- Sans filtre : export de tous les incidents.
- Avec des filtres : export des incidents correspondant aux critères sélectionnés.
- Sans résultat : export des en-têtes uniquement.
- Avec une plage de dates invalide : export désactivé.
- Pendant le téléchargement : bouton temporairement désactivé pour éviter les doubles clics.
- En cas d'erreur : affichage d'un message à l'utilisateur.

Le fichier utilise un encodage UTF-8 et peut être ouvert dans Excel.

Exemples de requêtes vers le backend :

```http
GET /api/incidents/export
GET /api/incidents/export?priorite=HAUTE
```

## Identité visuelle

L'interface d'origine a été retravaillée pour créer LabFix :

- Nouveau nom et logo.
- Navigation latérale personnalisée.
- Nouvelle présentation des locaux et des postes.
- Tableau de suivi des incidents.
- Indicateurs calculés à partir des données du backend.
- Variables CSS centralisées.
- Interface adaptée aux différentes tailles d'écran.
- Messages de chargement et d'erreur personnalisés.

## Prérequis

- Node.js 24
- npm
- Git
- Backend Spring Boot démarré avec Java 25

Docker est nécessaire uniquement pour les tests locaux du conteneur.

## Installation

Cloner le dépôt :

```bash
git clone https://github.com/Maintenance-TP4/incidents-labo-api-Frontend.git
cd incidents-labo-api-Frontend
```

Par défaut, le dépôt utilise `main` pour les versions stables. Pour travailler
sur les fonctionnalités en cours d'intégration :

```bash
git switch develop
```

Installer les dépendances :

```bash
npm ci
```

Démarrer le frontend :

```bash
npm run dev
```

Adresse du frontend : http://localhost:5173

Adresse du backend : http://localhost:8080

Les deux applications doivent être démarrées simultanément. Pour le filtrage
avancé et l'export CSV, le backend doit contenir les endpoints correspondants.
Consulter le README du dépôt backend pour les instructions de démarrage.

## Structure du projet

| Dossier ou fichier | Responsabilité |
|---|---|
| src/api/ | Communication avec l'API REST et téléchargement CSV |
| src/api/client.js | Client API et construction des requêtes filtrées et d'export |
| src/components/ | Composants React réutilisables |
| src/pages/ | Pages de l'application |
| src/pages/ListeIncidents.jsx | Liste des incidents, filtrage et export CSV |
| src/pages/filtresIncidents.js | Gestion des critères de filtrage |
| src/pages/listes.css | Styles des pages de listes |
| src/index.css | Variables CSS et styles globaux |
| src/App.jsx | Définition des routes |
| vite.config.js | Configuration Vite, proxy et couverture |
| sonar-project.properties | Configuration de SonarQube Cloud |
| .github/workflows/ci.yml | Pipeline CI/CD |
| Dockerfile | Construction de l'image Docker |
| nginx.conf | Configuration du serveur Nginx |

## Routes

| Route | Description |
|---|---|
| / | Liste des locaux |
| /locaux/:localId/postes | Liste des postes d'un local |
| /incidents | Liste des incidents, filtrage et export CSV |
| /incidents/nouveau | Signalement d'un incident |
| /incidents/:id | Détail d'un incident |

## Tests automatisés

Exécuter les tests :

```bash
npm test
```

Générer le rapport de couverture :

```bash
npm run test:coverage
```

Vérifier la qualité du code :

```bash
npm run lint
```

Les tests utilisent Vitest et Testing Library.
Les réponses de l'API sont simulées dans certains tests
afin de tester le frontend indépendamment du backend.

Le rapport de couverture LCOV est généré dans :

```text
coverage/lcov.info
```

### Résultats de référence

Résultats locaux obtenus lors de la validation de l'export CSV (9 décembre 2026) :

| Fichier de tests | Tests réussis |
|---|---:|
| client.test.js | 15 |
| filtrageApi.test.js | 5 |
| exportCsvApi.test.js | 5 |
| BarreNavigation.test.jsx | 3 |
| EtatsAffichage.test.jsx | 2 |
| ListeLocaux.test.jsx | 4 |
| ListePostes.test.jsx | 4 |
| ListeIncidents.test.jsx | 17 |
| **Total** | **55** |

| Indicateur de couverture Vitest | Résultat |
|---|---:|
| Instructions | 75,77 % |
| Branches | 82,84 % |
| Fonctions | 78,04 % |
| Lignes | 74,38 % |
| Lignes du client API | 100 % |
| Lignes de ListeIncidents.jsx | 98,61 % |

Oxlint : 0 erreur et 0 avertissement. Compilation : réussie.
Ces mesures représentent un état de référence du projet en développement,
et non une garantie de couverture pour les versions futures.

## Compilation

```bash
npm run build
```

Les fichiers compilés sont générés dans le dossier `dist/`.

## Conteneurisation Docker

Compiler le frontend :

```bash
npm ci
npm run build
```

Construire l'image :

```bash
docker build -t labfix-frontend:local .
```

Démarrer le conteneur :

```bash
docker run --rm -p 3000:80 labfix-frontend:local
```

Adresse : http://localhost:3000

Ce conteneur sert les fichiers statiques.
Un routage vers le backend est nécessaire pour utiliser
les fonctionnalités dépendant de l'API.

## Pipeline CI/CD

Le frontend dispose de son propre pipeline GitHub Actions.

Le pipeline effectue les opérations suivantes :

1. Récupération du code.
2. Installation des dépendances.
3. Analyse du code avec Oxlint.
4. Exécution des tests Vitest.
5. Génération du rapport de couverture.
6. Compilation du frontend.
7. Analyse SonarQube Cloud selon les conditions du workflow.
8. Publication des artefacts de couverture et de compilation.
9. Construction de l'image Docker.
10. Analyse des vulnérabilités avec Trivy.
11. Vérification du fonctionnement du conteneur Nginx.
12. Publication de l'image sur GHCR selon la branche ou le tag.
13. Création automatique d'une release lors d'un tag de version.

Le workflow se déclenche sur les branches `main`, `develop`, `feature/*`,
`release/*` et `hotfix/*`, sur les Pull Requests ciblant `main` ou `develop`,
sur les tags `v*.*.*`, ainsi que manuellement. Les étapes de publication sont
conditionnelles.

### SonarQube Cloud

L'analyse est configurée dans `sonar-project.properties` et dans le workflow CI.
Elle utilise le rapport `coverage/lcov.info` et le secret GitHub `SONAR_TOKEN`.
Le token ne doit jamais être enregistré dans le dépôt.

Dans la configuration actuelle, l'analyse est exécutée sur `main` et sur les
Pull Requests ciblant `main`. Le pipeline attend le résultat de la Quality Gate.

Lors de la préparation de la version v1.0.0, la Quality Gate de la PR de release
a été validée avec 92,3 % de couverture du nouveau code, 0 nouvelle issue et
0 % de duplication du nouveau code. Cette mesure diffère de la couverture
globale des lignes calculée par Vitest.

[Projet SonarQube Cloud](https://sonarcloud.io/project/overview?id=Maintenance-TP4_incidents-labo-api-Frontend)

[Historique GitHub Actions](https://github.com/Maintenance-TP4/incidents-labo-api-Frontend/actions)

## Sécurité

Trivy analyse les vulnérabilités des composants
du système et des bibliothèques présents dans l'image Docker.

Les vulnérabilités HIGH et CRITICAL disposant d'un correctif
font échouer le pipeline.

Les paquets Alpine sont mis à jour lors de la construction
de l'image Docker afin d'appliquer les correctifs disponibles.

Les dépendances GitHub Actions sont référencées par leur SHA
de commit complet afin de garantir l'utilisation d'une révision
précise des actions externes.

## GitHub Container Registry

Image du frontend :

```text
ghcr.io/maintenance-tp4/incidents-labo-api-frontend
```

La publication des images est configurée sur la branche
`main` et sur les tags de version :

- Push sur `main` : image identifiée par `sha-<commit>`.
- Push d'un tag `vX.Y.Z` : image identifiée par ce tag de version.

La version v1.0.0 a été publiée automatiquement. Pour la récupérer :

```bash
docker pull ghcr.io/maintenance-tp4/incidents-labo-api-frontend:v1.0.0
```

Une authentification est nécessaire tant que l'image est privée.

À partir de la version 1.1.0, le pipeline est configuré pour
construire et analyser les images AMD64 et ARM64 séparément,
puis publier un manifeste multi-architecture sur GHCR.

[Packages de l'organisation](https://github.com/orgs/Maintenance-TP4/packages)

## Releases GitHub

La version stable v1.0.0 a été publiée automatiquement le 9 décembre 2026.
Le pipeline associé au tag a créé la release, publié l'image Docker versionnée
et ajouté l'archive compilée `labfix-frontend.zip`.

[Releases du frontend](https://github.com/Maintenance-TP4/incidents-labo-api-Frontend/releases)

La version v1.1.0 est en préparation. Sa publication intervient après
l'intégration et la validation des fonctionnalités de l'équipe.

## Déploiement Kubernetes

Le frontend est conçu pour être déployé sur Azure Kubernetes
Service (AKS) avec Helm.

### Architecture

- Deployment : deux réplicas frontend.
- Service : ClusterIP sur le port 80.
- ConfigMap : configuration du serveur Nginx.
- Secret : authentification au registre privé GHCR.
- Ingress : accès à l'application depuis un navigateur.
- Images Docker compatibles AMD64 et ARM64.

L'Ingress assure le routage :

- `/` vers le frontend.
- `/api` vers le Service `labfix-backend` sur le port 8080.

### Structure des fichiers

- `k8s/` : manifestes Kubernetes.
- `helm/labfix-frontend/Chart.yaml` : métadonnées du chart.
- `helm/labfix-frontend/values.yaml` : paramètres du déploiement.
- `helm/labfix-frontend/templates/` : modèles Kubernetes.
- `helm/labfix-frontend/files/nginx.conf` : configuration Nginx.

### Prérequis

- Un cluster Azure AKS opérationnel.
- kubectl configuré pour accéder au cluster.
- Helm installé.
- Un contrôleur Ingress configuré avec la classe nginx.
- Le backend LabFix déployé dans le même namespace.
- Le Secret `ghcr-secret` présent dans ce namespace.
- L'image Docker v1.1.0 publiée sur GHCR.

Le fichier `k8s/secret.example.yaml` est fourni uniquement
à titre d'exemple. Il ne contient aucun identifiant réel
et ne doit pas être appliqué directement.

### Validation du chart

```bash
helm lint helm/labfix-frontend

helm template labfix-frontend helm/labfix-frontend \
  --namespace 6176721
```

### Installation ou mise à jour

Après la publication de l'image Docker et le déploiement
du backend, exécuter :

```bash
kubectl get secret ghcr-secret -n 6176721
kubectl get service labfix-backend -n 6176721

helm upgrade --install labfix-frontend helm/labfix-frontend \
  --namespace 6176721 \
  --set image.tag=v1.1.0 \
  --wait --timeout 5m
```

Le namespace 6176721 correspond à l'environnement AKS
utilisé pour le projet.

### Vérification du déploiement

```bash
kubectl get pods,services,ingress -n 6176721

kubectl rollout status deployment/labfix-frontend \
  -n 6176721

helm list -n 6176721
```

L'adresse publique du contrôleur Ingress peut être obtenue
avec la commande :

```bash
kubectl get services -n ingress-nginx
```

Cette adresse permet d'accéder au frontend depuis un navigateur
une fois le déploiement opérationnel.

### Retour à une version précédente

```bash
helm history labfix-frontend -n 6176721

helm rollback labfix-frontend NUMERO_REVISION \
  -n 6176721
```

Remplacer NUMERO_REVISION par la révision souhaitée.

### État de validation

Les manifestes Kubernetes et le chart Helm ont été générés
et validés localement avec Helm lint et Helm template.

La validation finale du déploiement sur Azure AKS et les tests
d'intégration frontend/backend restent à effectuer.

## Gestion des branches

Le projet respecte le modèle Gitflow :

- `main` : versions stables.
- `develop` : intégration.
- `feature/*` : développement des fonctionnalités.
- `release/*` : préparation des versions.
- `hotfix/*` : corrections urgentes.

Chaque modification doit passer par une Pull Request,
une revue de code et un pipeline CI réussi.
Les changements des branches de release sont également réintégrés dans `develop`.

## Versionnage

Le projet utilise le versionnage sémantique SemVer :

- MAJEUR : changement incompatible.
- MINEUR : nouvelle fonctionnalité compatible.
- CORRECTIF : correction de bogue.

Les changements sont documentés dans le fichier [CHANGELOG.md](CHANGELOG.md).

## Équipe

Projet réalisé en équipe dans le cadre du DEC
en Techniques de l'informatique au Cégep Marie-Victorin.

Cours : 420-515 — Maintenance logiciel.

Session : Automne 2026.
