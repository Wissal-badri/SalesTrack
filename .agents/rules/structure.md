---
trigger: always_on
---

# Project Structure and Architecture Rules

This document outlines the directory layout, naming conventions, and design patterns for the SalesTrack application.

## 1. Top-Level Structure
The project is organized as a monorepo consisting of two distinct modules:
- `/client` - Frontend React application (bootstrapped with Vite).
- `/server` - Backend Express REST API application.

## 2. Directory Layouts

### Client Structure (`/client/src/`)
* **`components/`**: Reusable presentational and container components (e.g. Buttons, Modals, Cards, Sidebar).
* **`pages/`**: Primary page-level components corresponding to router entries (e.g. Dashboard, Clients, Visits).
* **`context/`**: Global state providers (specifically `AuthContext.jsx`).
* **`services/`**: Encapsulates all backend API communications using axios. One service file per logical module:
  - `authService.js`
  - `clientService.js`
  - `visitService.js`
  - `orderService.js`
  - `dashboardService.js`
* **`utils/`**: Helper methods, date formats, role-based helpers, and validation utilities.

### Server Structure (`/server/`)
* **`models/`**: Sequelize models mapping directly to MySQL tables. Each model must reside in its own file.
* **`routes/`**: Route definition files. Each file defines its own Express router, which is then imported and registered in the main `server/index.js` file.
* **`middleware/`**: Cross-cutting handlers (e.g. authentication, authorization, role validators, input validation, error handling).
* **`seeders/`**: DB synchronization and seed scripts.
* **`controllers/`**: Logic handlers mapping route requests to database responses.

## 3. Router and Auth Flow
* **Authentication Context**: Global user session state is managed via `AuthContext.jsx` in `/client/src/context/AuthContext.jsx`.
* **Routing**: Handled by React Router v6 in `App.jsx`.
* **Protected Routes**: Custom component `PrivateRoute` wraps and protects authenticated routes. Any unauthenticated access requests will automatically redirect to the Login page.
