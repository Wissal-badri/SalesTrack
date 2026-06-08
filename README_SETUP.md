# SalesTrack — Installation et Déploiement

Ce guide vous explique étape par étape comment lancer le projet SalesTrack pour la toute première fois sur votre machine.

## Prérequis
- **Node.js** installé (version 16+ recommandée).
- **MySQL** installé et en cours d'exécution.
- **Git** (pour récupérer le code).

---

## Étape 1 : Préparation de la base de données
1. Ouvrez MySQL (via phpMyAdmin, MySQL Workbench ou ligne de commande).
2. Créez une nouvelle base de données vide :
   ```sql
   CREATE DATABASE salestrack_db;
   ```

## Étape 2 : Configuration du Backend (Serveur)
1. Ouvrez un terminal et naviguez dans le dossier Backend :
   ```bash
   cd Backend
   ```
2. Installez les dépendances du projet :
   ```bash
   npm install
   ```
3. Créez votre fichier de variables d'environnement. Dupliquez le fichier `.env.example` en le renommant `.env`, puis mettez à jour la configuration de votre base de données :
   ```env
   DB_NAME=salestrack_db
   DB_USER=root
   DB_PASS=votre_mot_de_passe
   DB_HOST=127.0.0.1
   JWT_SECRET=super_secret_key_salestrack
   PORT=5000
   ```
4. Initialisez la base de données en exécutant le script de "seed" (qui va créer les tables et insérer un jeu de données initial) :
   ```bash
   npm run seed:rich
   ```
   *(Ou `node seeders/rich-seed.js` selon votre package.json)*
5. Lancez le serveur de développement :
   ```bash
   npm run dev
   ```

## Étape 3 : Configuration du Frontend (Client)
1. Ouvrez un **nouveau** terminal et naviguez dans le dossier Frontend :
   ```bash
   cd Frontend
   ```
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Lancez l'application React / Vite :
   ```bash
   npm run dev
   ```

## Étape 4 : Connexion à l'application
Ouvrez votre navigateur web à l'adresse indiquée par Vite (généralement `http://localhost:5173`).
Vous pouvez utiliser les comptes de test générés par le script d'initialisation :
- **Admin :** `admin@salestrack.com` (mdp : `password123`)
- **Manager :** `manager@salestrack.com` (mdp : `password123`)
- **Commercial :** `commercial@salestrack.com` (mdp : `password123`)
