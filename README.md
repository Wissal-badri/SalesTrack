# SalesTrack

SalesTrack is a comprehensive commercial management application designed to track clients, field visits, and orders across different team roles (Commercial, Manager, Admin). 

The application is split into two primary components: a React frontend and an Express/Node.js backend with MySQL.

## 🚀 Features
- **Role-Based Access Control (RBAC):** Admin, Manager, and Commercial roles with customized data visibility.
- **Client & Prospect Management:** Track client statuses, categories, and channels.
- **Visit Tracking:** Log commercial appointments, statuses, and reasons for non-orders.
- **Order Processing:** Create drafts (devis) and validated orders.
- **Premium UI:** "Midnight Blue" dark mode design with Light mode support.

---

## 🔑 Test Data & Accounts

To quickly test the application, you can use the pre-seeded accounts. The login page provides quick access buttons to autofill these credentials.

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@salestrack.com` | `admin123` | Full system access. Can manage users and assign clients globally. |
| **MANAGER** | `manager@salestrack.com` | `manager123` | Can view the activity and clients of commercials under their supervision. |
| **COMMERCIAL** | `commercial@salestrack.com`| `commercial123` | Can only view their assigned clients, their own visits, and their own orders. |

### Sample Clients Generated
- **CL001** (Cafe Ritz) - Actif, assigned to Commercial.
- **CL002** (Hotel Plaza) - Actif, assigned to Commercial.
- **CL003** (Supermarché Express) - Prospect, assigned to Commercial.

---

## 📁 Project Structure

The repository is structured as a monorepo containing `/Frontend` and `/Backend`.

### `/Frontend` (React / Vite)
The frontend is a single-page application built with React and styled using pure CSS variables and glassmorphism.

- `src/App.jsx`: The root component. Handles routing and protects private routes.
- `src/index.css`: The global CSS stylesheet containing the design system (Midnight blue theme, Light mode overrides).
- `src/main.jsx`: The React entry point.
- **`src/components/`**: Reusable UI elements.
  - `Sidebar.jsx`: The main navigation menu. Contains the Theme Toggle and the User Guide modal trigger.
  - `GuideModal.jsx`: A popup containing the application instructions and test data.
  - `PrivateRoute.jsx`: A wrapper that redirects unauthenticated users to the Login page.
  - `OrderModal.jsx` / `VisitModal.jsx`: Modals for creating and editing records.
  - `StatCard.jsx`: Dashboard metric cards.
- **`src/pages/`**: Main application views.
  - `Login.jsx`: The authentication screen featuring quick-login pills.
  - `Dashboard.jsx`: Analytics and performance metrics.
  - `Clients.jsx`, `Orders.jsx`, `Visits.jsx`: Data grids for managing respective entities.
  - `Users.jsx`: User management (Admin/Manager only).
- **`src/context/`**: Global state management.
  - `AuthContext.jsx`: Manages the JWT token and user session data.
  - `ThemeContext.jsx`: Manages the Light/Dark mode state and persists it to local storage.
- **`src/services/`**: Axios API wrappers for communicating with the backend.

### `/Backend` (Node.js / Express / Sequelize)
The RESTful API handling database operations and authentication.

- `index.js`: The entry point that sets up Express, middleware, CORS, and registers routes.
- **`config/`**:
  - `database.js`: Sequelize connection configuration.
- **`models/`**: Sequelize definitions for MySQL tables (`User`, `Client`, `Visit`, `Order`, `OrderLine`).
- **`routes/`**: Express route definitions grouping related endpoints (`authRoutes`, `clientRoutes`, etc.).
- **`controllers/`**: The core business logic handling API requests and database queries.
- **`middleware/`**:
  - `authMiddleware.js`: Verifies JWT tokens and enforces Role-Based Access Control restrictions on endpoints.
- **`seeders/`**:
  - `seed.js`: A script that automatically resets the database and injects initial mock data (Users, Clients, Visits, Orders) for testing.

---

## 🛠️ How to Run

### Backend
1. Navigate to the `Backend` directory.
2. Ensure you have a MySQL server running and a `.env` file configured.
3. Run `npm install`
4. Run `npm run seed` to populate the database with test data.
5. Run `npm run dev` to start the server on port 5000.

### Frontend
1. Navigate to the `Frontend` directory.
2. Run `npm install`
3. Run `npm run dev` to start the Vite development server.
4. Access the app in your browser (usually `http://localhost:5173`).
