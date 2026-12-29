<div align="center">

# OpenClassrooms - Eco-Bliss-Bath
### Tests automatisés avec Cypress
</div>

<p align="center">
    <img src="https://img.shields.io/badge/MariaDB-v11.7.2-blue">
    <img src="https://img.shields.io/badge/Symfony-v6.2-blue">
    <img src="https://img.shields.io/badge/Angular-v13.3.0-blue">
    <img src="https://img.shields.io/badge/Cypress-v16-brightgreen">
    <img src="https://img.shields.io/badge/docker--build-passing-brightgreen">
  <br><br>
</p>

Eco Bliss Bath est une boutique en ligne de produits de beauté écoresponsables (savons solides).
Ce dépôt contient l'application (API + front) ainsi que les **tests automatisés Cypress** réalisés pour la campagne de tests de la version 1.0.0 : tests d'API, smoke tests, tests de sécurité (XSS) et tests fonctionnels (connexion et panier).

# Sommaire
1. [Prérequis](#prérequis)
2. [Installation et démarrage de l'application](#installation-et-démarrage-de-lapplication)
3. [Installation de Cypress](#installation-de-cypress)
4. [Lancer les tests](#lancer-les-tests)
5. [Contenu des tests](#contenu-des-tests)
6. [Données de test](#données-de-test)
7. [Points d'attention](#points-dattention)

# Prérequis
Pour démarrer l'application et lancer les tests, vous devez avoir installé :
- [Docker](https://www.docker.com/) (avec Docker Compose)
- [Node.js](https://nodejs.org/) (version LTS recommandée) et npm
- Git

# Installation et démarrage de l'application

### 1. Cloner le projet
```
git clone https://github.com/aimeeas/exercise-Eco-Bliss-Bath-V2.git
cd exercise-Eco-Bliss-Bath-V2
```

### 2. Démarrer l'API et la base de données
```
docker compose up -d
```
Vérifiez dans Docker Desktop que les conteneurs `bliss-bath-symfony` et `bliss-bath-bdd` sont démarrés (pastille verte).
- API : http://localhost:8081
- Documentation de l'API (Swagger) : http://localhost:8081/api/doc

### 3. Démarrer le front
Dans un **nouveau terminal** :
```
cd ./frontend
npm install
npm start
```
Le site est accessible sur http://localhost:4200.
⚠️ Laissez ce terminal ouvert pendant toute la durée des tests : si vous le fermez, le front s'arrête.

# Installation de Cypress
Revenez à la **racine du projet** (dossier qui contient `cypress.config.js`) et installez les dépendances :
```
npm install
```
Cette commande installe Cypress à partir du fichier `package.json`.

# Lancer les tests
⚠️ L'API (Docker) **et** le front (`npm start`) doivent être démarrés avant de lancer les tests.

### Avec l'interface graphique de Cypress
```
npm run cy:open
```
Choisissez **E2E Testing**, un navigateur, puis cliquez sur le fichier de test à exécuter.

### En ligne de commande (tous les tests)
```
npm run cy:run
```

### En ligne de commande (un seul fichier)
```
npx cypress run --spec cypress/e2e/api.cy.js
```
Remplacez `api.cy.js` par le fichier souhaité.

### Choisir un navigateur
```
npx cypress run --browser chrome
npx cypress run --browser firefox
npx cypress run --browser edge
```
(le navigateur doit être installé sur votre ordinateur)

# Contenu des tests
Tous les fichiers de test se trouvent dans `cypress/e2e/`.

| Fichier | Catégorie | Ce qui est testé |
|---|---|---|
| `api.cy.js` | Tests d'API | Accès au panier sans connexion, connexion (utilisateur connu / inconnu), fiche produit, contenu du panier, ajout d'un produit disponible / en rupture de stock, ajout d'un avis, validation de commande |
| `smoke.cy.js` | Smoke tests | Présence des champs et du bouton de connexion, présence du bouton d'ajout au panier quand l'utilisateur est connecté, présence du champ de disponibilité du produit |
| `xss.cy.js` | Sécurité | Absence de faille XSS dans les avis (7 codes malveillants testés) et absence d'injection HTML dans le titre et le commentaire d'un avis |
| `connexion.cy.js` | Fonctionnel | Connexion avec des identifiants valides, refus d'un mauvais mot de passe, déconnexion |
| `panier.cy.js` | Fonctionnel | Ajout d'un produit (affichage dans le panier et baisse du stock), cohérence entre le panier affiché et l'API, blocage d'un produit en rupture de stock, refus des quantités négatives et supérieures à 20 |

Les éléments de la page sont ciblés grâce aux attributs `data-cy` présents dans le code du front.

# Données de test
- Compte utilisateur de test : `test2@test.fr` / `testtest` (identifiants fournis dans le bilan de campagne initial)
- Produit disponible utilisé : ID 9 « Mousse de rêve »
- Produit en rupture de stock utilisé : ID 3 « Sentiments printaniers »

Les identifiants des produits sont définis en haut des fichiers `api.cy.js` et `panier.cy.js` et peuvent être modifiés si besoin (liste des produits : http://localhost:8081/products).

# Points d'attention

### Certains tests échouent volontairement
Un test en échec signale une anomalie de l'application, pas une erreur du test. Les tests suivants échouent à cause de bugs connus, détaillés dans le bilan de campagne de tests :
- `api.cy.js` : un produit en rupture de stock peut être ajouté au panier
- `panier.cy.js` : le bouton d'ajout au panier reste actif sur un produit en rupture de stock
- `panier.cy.js` : une quantité supérieure à 20 est acceptée sur la fiche produit
- `xss.cy.js` : le HTML saisi dans le commentaire d'un avis est interprété

### Code de retour de l'accès au panier sans connexion
La spécification initiale attend un code **403**, l'API renvoie **401**. Le test vérifie le code 401, conforme à la norme HTTP (401 = utilisateur non authentifié, 403 = utilisateur authentifié mais sans droits). Il est recommandé de mettre à jour la spécification.

### Les tests modifient les données
Les tests ajoutent des produits au panier, valident des commandes et publient des avis. Après plusieurs exécutions, les stocks diminuent et la page des avis se remplit.
Pour **réinitialiser la base de données** avec ses données d'origine :
```
docker compose down
rm -rf mysql
docker compose up -d
```
(la base est recréée à partir du fichier `data/diay0794_ebb.sql`)