
# Changelog

Toutes les modifications importantes du frontend LabFix
sont documentées dans ce fichier.

Le projet respecte le versionnage sémantique (SemVer).

## [1.0.0] - 2026-12-09

Première version stable du frontend LabFix.

### Ajouts

- Création de l'identité visuelle LabFix.
- Ajout d'un logo personnalisé.
- Ajout d'une navigation latérale.
- Ajout d'indicateurs pour les postes et les incidents.
- Configuration de Vitest et Testing Library.
- Ajout de 32 tests automatisés.
- Amélioration de la couverture des tests des pages de liste et du client API.
- Génération du rapport de couverture LCOV.
- Configuration du pipeline GitHub Actions.
- Publication des artefacts de compilation et de couverture.
- Ajout du Dockerfile frontend.
- Configuration du serveur Nginx.
- Intégration de l'analyse de sécurité Trivy.
- Configuration de SonarCloud et du rapport de couverture.
- Configuration de la publication des images sur GHCR.
- Configuration de la création automatique des releases GitHub.

### Modifications

- Refonte de la présentation des locaux.
- Refonte de la présentation des postes informatiques.
- Transformation de la liste des incidents en tableau.
- Centralisation des couleurs et des styles.
- Amélioration des messages de chargement et d'erreur.
- Mise à jour de la documentation du frontend.

### Corrections

- Correction du test de démarrage du conteneur Nginx.
- Ajout de nouvelles tentatives de connexion pendant
  le démarrage du serveur.
- Vérification de l'existence du conteneur avant
  l'affichage de ses logs.
- Correction des vulnérabilités système détectées par Trivy
  grâce à la mise à jour des paquets Alpine.
