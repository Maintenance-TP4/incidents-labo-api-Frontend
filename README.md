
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
- Filtrage par statut et priorité.
- Signalement d'un incident.
- Consultation du détail d'un incident.
- Suivi et changement du statut d'un incident.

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

Les deux applications doivent être démarrées simultanément.

## Structure du projet

| Dossier ou fichier | Responsabilité |
|---|---|
| src/api/ | Communication avec l'API REST |
| src/components/ | Composants React réutilisables |
| src/pages/ | Pages de l'application |
| src/pages/listes.css | Styles des pages de listes |
| src/index.css | Variables CSS et styles globaux |
| src/App.jsx | Définition des routes |
| vite.config.js | Configuration Vite, proxy et couverture |
| .github/workflows/ci.yml | Pipeline CI/CD |
| Dockerfile | Construction de l'image Docker |
| nginx.conf | Configuration du serveur Nginx |

## Routes

| Route | Description |
|---|---|
| / | Liste des locaux |
| /locaux/:localId/postes | Liste des postes d'un local |
| /incidents | Liste des incidents |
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
7. Publication des artefacts.
8. Construction de l'image Docker.
9. Analyse des vulnérabilités avec Trivy.
10. Vérification du fonctionnement du conteneur Nginx.
11. Publication de l'image sur GHCR selon la branche ou le tag.
12. Création automatique d'une release lors d'un tag de version.

L'intégration SonarQube Cloud est en attente
d'autorisation du propriétaire de l'organisation.

## Sécurité

Trivy analyse les vulnérabilités des composants
du système et des bibliothèques présents dans l'image Docker.

Les vulnérabilités HIGH et CRITICAL disposant d'un correctif
font échouer le pipeline.

Les paquets Alpine sont mis à jour lors de la construction
de l'image Docker afin d'appliquer les correctifs disponibles.

## GitHub Container Registry

Image du frontend :

```text
ghcr.io/maintenance-tp4/incidents-labo-api-frontend
```

La publication des images est configurée sur la branche
main et sur les tags de version.

Exemple de récupération après publication de la version :

```bash
docker pull ghcr.io/maintenance-tp4/incidents-labo-api-frontend:v1.0.0
```

Une authentification peut être nécessaire si l'image est privée.

## Déploiement Kubernetes

Le frontend est destiné à être déployé sur Azure Kubernetes
Service avec Helm.

L'Ingress assure le routage :

- `/` vers le frontend.
- `/api` vers le backend.

Les instructions détaillées de déploiement seront ajoutées
après la validation des manifestes Kubernetes et du chart Helm.

## Gestion des branches

Le projet respecte le modèle Gitflow :

- main : versions stables.
- develop : intégration.
- feature/* : développement des fonctionnalités.
- release/* : préparation des versions.
- hotfix/* : corrections urgentes.

Chaque modification passe par une Pull Request,
une revue de code et un pipeline CI réussi.

## Versionnage

Le projet utilise le versionnage sémantique SemVer :

- MAJEUR : changement incompatible.
- MINEUR : nouvelle fonctionnalité compatible.
- CORRECTIF : correction de bogue.

Les changements sont documentés dans le fichier CHANGELOG.md.

## Équipe

Projet réalisé en équipe dans le cadre du DEC
en Techniques de l'informatique au Cégep Marie-Victorin.

Cours : 420-515 — Maintenance logiciel.

Session : Automne 2026.
