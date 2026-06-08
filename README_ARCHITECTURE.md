# SalesTrack — Architecture du Projet

SalesTrack est une application web moderne pour la gestion commerciale et le suivi CRM. L'application repose sur une architecture **Monorepo** avec une séparation claire entre le **Frontend** et le **Backend**.

## 1. Architecture Globale (Monorepo)

Le projet est divisé en deux modules principaux :
- **/client (Frontend)** : Application cliente (interface utilisateur)
- **/server (Backend)** : Serveur REST API

## 2. Le Frontend (Client React)

- **Framework principal :** React.js bootstrapper avec Vite.js pour des performances de compilation optimales.
- **Routage :** Géré par `react-router-dom` (React Router v6).
- **Communication réseau :** `Axios` est utilisé pour appeler l'API du backend, avec des intercepteurs configurés pour injecter automatiquement les tokens JWT.
- **Gestion de l'État :** Utilisation intensive de Context API (`AuthContext`, `ThemeContext`) pour la session utilisateur et les préférences.
- **Styles :** Design System personnalisé en CSS Vanilla moderne (Glassmorphism, variables CSS, Flexbox/Grid).

## 3. Le Backend (Serveur Node.js)

- **Serveur & API :** Express.js gérant les requêtes REST de l'application cliente.
- **Base de Données & ORM :** MySQL interfacé avec Sequelize ORM.
- **Authentification & Sécurité :** JWT (JSON Web Tokens) pour sécuriser l'API avec des middlewares appliquant le modèle RBAC (Role-Based Access Control).
- **Stockage de Fichiers :** Utilisation de `multer` pour réceptionner, valider et stocker les photos des visites commerciales localement.

## 4. Modèle RBAC (Role-Based Access Control)

La sécurité applicative est gérée par des rôles stricts, appliqués à la fois dans le frontend (masquage d'UI) et vérifiés rigoureusement côté backend (vérification JWT) :
- **ADMIN :** Accès global à toutes les entités de toutes les équipes.
- **MANAGER :** Peut voir uniquement les clients, visites, et commandes de ses propres subordonnés (Commerciaux affectés).
- **COMMERCIAL :** Ne voit et ne gère que ses propres données et clients.
