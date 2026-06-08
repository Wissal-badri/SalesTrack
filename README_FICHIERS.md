# SalesTrack — Guide d'Architecture & Description des Fichiers

SalesTrack est une application web d'excellence pour la gestion commerciale et le suivi de pipeline CRM. L'application est structurée en monorepo avec un **Frontend** (React / Vite) et un **Backend** (Node.js / Express / Sequelize / MySQL).

Ce document fournit la description détaillée de chaque fichier du projet et de sa fonction au sein de l'application.

---

## 📁 Racine du Projet

* **`README.md`** : Ce fichier de documentation générale en français présentant la structure et le fonctionnement de chaque fichier.
* **`.gitignore`** : Définit les fichiers et répertoires ignorés par Git (comme `node_modules`, les variables d'environnement `.env` et les dossiers d'uploads locaux).

---

## 📁 Dossier `/Backend` (Serveur REST API)

Le serveur gère l'authentification JWT, l'application des droits RBAC, la validation des fichiers multer pour les photos de visite, ainsi que la synchronisation de la base de données MySQL.

### Fichiers de Configuration & Point d'Entrée
* **`index.js`** : Point d'entrée de l'API Express. Initialise le serveur, configure les middlewares globaux (CORS, JSON parser), sert les fichiers statiques du dossier d'uploads, connecte et synchronise automatiquement le schéma de la base de données avec `sequelize.sync({ alter: true })`, puis démarre l'écoute réseau sur le port `5000`.
* **`config/database.js`** : Initialise l'instance Sequelize en lisant les configurations depuis les variables d'environnement `.env` pour la connexion au serveur MySQL local ou distant.

### Fichiers Utilitaires & Tests
* **`checkDB.js`** : Script utilitaire rapide permettant de vérifier le statut de la base de données et de compter le nombre actuel de clients, visites et commandes enregistrés.
* **`testDashboard.js`** : Script de test technique simulant les requêtes SQL complexes et les agrégations du tableau de bord (revenus mensuels, répartition des catégories de clients) pour valider leur bon fonctionnement.
* **`testApi.js`** : Fichier de test basique pour effectuer des appels de validation locaux sur le serveur.

### Middlewares (`/middleware`)
* **`middleware/auth.js`** : Middleware critique d'authentification et d'autorisation.
  * Extrait et décode le JWT token depuis les headers HTTP.
  * Valide les rôles (`ADMIN`, `MANAGER`, `COMMERCIAL`) et restreint l'accès aux routes privées en fonction des droits RBAC.
* **`middleware/uploadMiddleware.js`** : Configure `multer` pour le stockage des fichiers photos de preuves soumis par les commerciaux. Assure le renommage unique, la restriction de taille à 5 Mo et la validation des extensions autorisées (jpg, png, webp).

### Modèles Sequelize (`/models`)
* **`models/index.js`** : Importe l'instance de base de données Sequelize et charge tous les modèles. Définit et configure l'intégralité des associations SQL (relations 1-to-N, N-to-N et hiérarchies d'utilisateurs).
* **`models/user.js`** : Modèle représentant les employés (`firstName`, `lastName`, `email`, `password` haché, rôle `ADMIN/MANAGER/COMMERCIAL`, et `managerId` hiérarchique).
* **`models/client.js`** : Modèle pour les entreprises et prospects (`code`, `name`, `city`, `canal` de distribution, `category` d'activité, `assignedUserId` pour le commercial en charge, et `status`).
* **`models/visit.js`** : Représente les interactions sur le terrain (`clientId`, `userId`, `date`, `purpose`, `comment`, `status` d'achat, `nonOrderReason` optionnel, `photoUrls` au format texte sérialisé JSON, `gpsLat` et `gpsLng`).
* **`models/order.js`** : Représente les devis et les commandes créés par les commerciaux (`clientId`, `userId`, `type`, et `status` d'avancement).
* **`models/orderLine.js`** : Lignes d'articles rattachées à une commande (`orderId`, `productName`, `quantity`, `unitPrice` et `total` calculé via des hooks Sequelize automatiques lors de l'enregistrement).

### Contrôleurs de Logique Métier (`/controllers`)
* **`controllers/authController.js`** : Gère la connexion des utilisateurs. Compare les mots de passe cryptés via `bcrypt` et génère le token JWT signé valable 8 heures.
* **`controllers/clientController.js`** : Implémente le CRUD pour les clients avec filtrage strict par rôle (un Commercial ne voit que ses clients, le Manager voit son équipe, l'Admin voit tout).
* **`controllers/visitController.js`** : Gère les comptes-rendus de visites commerciales. Enregistre les multiples fichiers photos envoyés par le client, capture les coordonnées GPS et applique les vérifications de droits.
* **`controllers/orderController.js`** : Gère la création, la modification et la suppression de devis et commandes de produits.
* **`controllers/userController.js`** : Contrôleur réservé aux administrateurs pour créer, modifier ou lister les comptes utilisateurs de l'entreprise.
* **`controllers/dashboardController.js`** : Calcule les KPIs en temps réel (chiffre d'affaires total, clients actifs, visites effectuées, évolution mensuelle, répartition sectorielle et le classement des performances des commerciaux).

### Définitions des Routes API (`/routes`)
Ces fichiers définissent les endpoints HTTP mappés sur les fonctions des contrôleurs correspondants :
* **`routes/authRoutes.js`** : Point d'accès `/api/auth/login`.
* **`routes/clientRoutes.js`** : Endpoints `/api/clients/*` protégés.
* **`routes/visitRoutes.js`** : Endpoints `/api/visits/*` (avec intégration de `multer` en upload d'array).
* **`routes/orderRoutes.js`** : Endpoints `/api/orders/*`.
* **`routes/userRoutes.js`** : Endpoints `/api/users/*` sécurisés par rôle.
* **`routes/dashboardRoutes.js`** : Endpoint `/api/dashboard/stats` pour les graphiques.

### Scripts d'Initialisation de Données (`/seeders`)
* **`seeders/seed.js`** : Script d'initialisation de base. Vide les tables et réinjecte des utilisateurs et clients de base.
* **`seeders/rich-seed.js`** : Script d'initialisation avancé. Injecte 20 clients réels marocains, 60 visites commerciales simulées réparties sur 6 mois, et 29 commandes d'articles pour générer des graphiques de tableau de bord vivants et réalistes.

---

## 📁 Dossier `/Frontend` (Application React / Client)

L'application cliente est développée en React, gérée par Vite et structurée de façon modulaire.

### Point d'Entrée & Configuration Graphique
* **`main.jsx`** : Point d'entrée de React. Monte l'application dans le DOM HTML.
* **`App.jsx`** : Composant racine gérant le routage de l'application via React Router v6, assurant la protection des pages via le middleware `PrivateRoute`.
* **`index.css`** : Feuille de style globale regroupant la charte graphique de l'application (Midnight Blue, dégradés dorés premium, effet de glassmorphism, barre latérale fixe, et filtre collé/sticky).

### Contextes Globaux (`/src/context`)
* **`context/AuthContext.jsx`** : Stocke l'état d'authentification de l'utilisateur actuel (token JWT, rôle, nom) et fournit les fonctions de connexion et de déconnexion.
* **`context/ThemeContext.jsx`** : Permet de basculer de façon dynamique entre le thème Sombre (Midnight Blue) et le thème Clair. Sauvegarde la préférence de l'utilisateur dans le stockage local du navigateur.

### Services de Communication API (`/src/services`)
* **`services/api.js`** : Instance globale Axios pré-configurée avec l'URL de base du serveur API. Injecte automatiquement le token JWT stocké dans les en-têtes HTTP de chaque requête sortante.
* **`services/authService.js`** : Gère l'appel API de connexion.
* **`services/clientService.js`** : Fonctions de communication avec l'API clients.
* **`services/visitService.js`** : Gère les requêtes liées aux visites (envoie les données en multipart/form-data pour supporter l'upload d'un tableau d'images).
* **`services/orderService.js`** : Fonctions d'appels pour les devis et commandes de produits.
* **`services/dashboardService.js`** : Interroge l'API du tableau de bord pour charger les indicateurs clés.

### Composants Réutilisables (`/src/components`)
* **`components/Sidebar.jsx`** : Barre latérale de navigation de gauche, adaptative en fonction du rôle utilisateur, contenant le bouton de déconnexion, le basculement de thème et l'aide.
* **`components/GuideModal.jsx`** : Modal d'aide interactive expliquant les règles d'utilisation de la plateforme et présentant les comptes de test rapides.
* **`components/StatCard.jsx`** : Bloc KPI valorisant une statistique du tableau de bord avec une icône animée et une surbrillance personnalisée.
* **`components/ConfirmDeleteModal.jsx`** : Boîte de dialogue de confirmation d'action critique (suppression définitive) avec des indicateurs de sécurité visuels rouges premium.
* **`components/VisitModal.jsx`** : Formulaire interactif et fiche de détails.
  * Permet la sélection et pré-visualisation dynamique de plusieurs photos en grille avec bouton de suppression locale.
  * Capture les coordonnées de géolocalisation GPS du navigateur.
  * Offre un mode consultation en lecture seule (pour les admins et managers) intégrant un lien direct Google Maps et une lightbox d'agrandissement photo.
* **`components/OrderModal.jsx`** : Formulaire permettant de configurer des commandes ou devis, d'ajouter des articles dynamiquement avec des champs quantité et prix unitaire calculés en temps réel.

### Pages de l'Application (`/src/pages`)
* **`pages/Login.jsx`** : Écran d'authentification ergonomique proposant des raccourcis de saisie automatique pour les comptes ADMIN, MANAGER et COMMERCIAL.
* **`pages/Dashboard.jsx`** : Tableau de bord dynamique.
  * Graphique d'aire de l'évolution des chiffres d'affaires sur 6 mois.
  * Diagramme circulaire de répartition sectorielle des clients.
  * Diagramme circulaire des bilans de visites (commandes vs non-commandes).
  * Tableau du classement des performances commerciales de l'équipe (Visites et CA en temps réel).
  * Bouton d'actualisation manuelle immédiate des indicateurs.
* **`pages/Clients.jsx`** : Grille de données listant les clients et prospects assignés, avec filtres fixes au défilement et actions de création, mise à jour ou suppression.
* **`pages/Visits.jsx`** : Journal de suivi des visites commerciales sur le terrain, permettant de consulter le détail complet de chaque rapport (photos, GPS) et d'ajouter de nouvelles entrées.
* **`pages/Orders.jsx`** : Registre complet des commandes et devis avec possibilité d'ajouter ou de modifier des lignes d'articles associées.
* **`pages/Users.jsx`** : Interface d'administration pour la gestion des collaborateurs (création de comptes, attribution de rôles et désignation de managers).
