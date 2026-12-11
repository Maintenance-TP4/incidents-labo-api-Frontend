# Changelog

Toutes les modifications importantes du frontend LabFix
sont documentées dans ce fichier.

Le projet respecte le versionnage sémantique (SemVer).

## [1.2.0]

### Ajouts

- Affichage des statistiques des incidents dans la page des postes.
- Affichage du nombre d'incidents ouverts.
- Affichage du temps moyen de résolution.
- Affichage du poste le plus signalé.
- Ajout de sept tests du client API.
- Ajout de cinq tests d'intégration React.

### Modifications

- Réutilisation des composants visuels existants de LabFix.
- Chargement indépendant des statistiques et de l'inventaire.
- Gestion des erreurs et des statistiques indisponibles.
- Passage de 75 à 87 tests automatisés réussis localement.
- Couverture globale des lignes de 88,81 %.
- Actualisation du chart Helm et des références GHCR.
- Mise à jour de la documentation.

Version mineure SemVer : ajout d'une fonctionnalité compatible
avec les fonctionnalités existantes.

## [1.1.0]

Version préparée pour la livraison finale de LabFix.

### Ajouts

- Recherche des incidents par description.
- Filtrage avancé par local, statut, priorité et plage de dates.
- Combinaison et réinitialisation des critères de filtrage.
- Affichage du nombre d'incidents correspondant aux filtres.
- Ajout du bouton Exporter CSV dans la liste des incidents.
- Téléchargement de tous les incidents ou des résultats filtrés via l'API backend.
- Exportation des en-têtes CSV lorsque la liste filtrée est vide.
- Ajout de tests automatisés pour le filtrage et l'export CSV.
- Affichage de l'historique des changements de statut des incidents.
- Affichage des commentaires de suivi des incidents.
- Ajout de commentaires horodatés sur les incidents.
- Ajout de tests automatisés pour l'historique et les commentaires.
- Ajout des manifestes Kubernetes : Deployment, Service, ConfigMap,
  Secret (exemple) et Ingress.
- Ajout du chart Helm pour le déploiement du frontend.
- Ajout du déploiement continu sur Azure AKS.
- Authentification Azure avec OIDC et une identité managée.
- Vérification automatique du rollout Kubernetes.

### Modifications

- Raccordement du filtrage avancé au backend REST.
- Adaptation du client API pour les paramètres de filtrage et le téléchargement CSV.
- Adaptation de l'interface et des styles des pages de listes.
- Conservation des indicateurs globaux lors du filtrage.
- Gestion des erreurs de téléchargement, prévention des doubles clics et
  validation des plages de dates pour l'export.
- Réintégration des améliorations de tests et du versionnage de la release v1.0.0
  dans develop.
- Passage de 32 à 75 tests automatisés réussis par rapport au socle v1.0.0.
- Adaptation du pipeline Docker aux architectures AMD64 et ARM64.
- Configuration de la publication des images multi-architecture sur GHCR.
- Sécurisation des dépendances GitHub Actions par SHA complet.
- Configuration du routage frontend et backend par Ingress.
- Configuration de deux réplicas frontend.
- Couverture globale des lignes de 74,38 % lors de la validation de l'export CSV.
- Mise à jour de la documentation du filtrage, de l'export CSV et du pipeline CI/CD.

- Validation du déploiement Azure AKS et du pipeline CD.
- Mise à jour de la documentation finale.

### Corrections

- Alignement du contrat API de l'historique sur le champ `dateModification`.
- Prise en charge des transitions historiques sans identifiant.
- Correction des appels asynchrones dans les effets React.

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
