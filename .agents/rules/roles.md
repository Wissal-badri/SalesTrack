---
trigger: always_on
---

# Role-Based Access Control (RBAC) Rules

This document outlines the system permissions and data visibility restrictions associated with each user role in SalesTrack.

## 1. Role Visibility Matrix

### COMMERCIAL
The COMMERCIAL role is a field-sales representative.
* **Clients Scope**: Can only view and modify clients where `assignedUserId = req.user.id`.
* **Visits Scope**: Can only view, create, or update visits where `userId = req.user.id`.
* **Orders Scope**: Can only view or place orders where `userId = req.user.id`.
* **Dashboard Scope**: Dashboard metrics show only their own personal key performance indicators (KPIs) (e.g. personal revenue, planned vs completed visits, active assigned clients).

### MANAGER
The MANAGER role supervises a team of commercials.
* **Clients Scope**: Can view clients where the client's `assignedUserId` belongs to a Commercial whose `managerId = req.user.id`.
* **Visits Scope**: Can view visits log for all Commercials under their supervision.
* **Orders Scope**: Can view orders placed by all Commercials under their supervision.
* **Dashboard Scope**: Dashboard metrics show aggregated KPIs for their entire subordinate team.

### ADMIN
The ADMIN role has full system clearance.
* **Clients Scope**: Unlimited access. Can view and update all client records, and assign or reassign clients to any Commercial.
* **Visits Scope**: Unlimited access to all visits.
* **Orders Scope**: Unlimited access to all orders.
* **User Management**: Exclusive access to create, view, update, or deactivate user accounts (Commercials and Managers).
* **Dashboard Scope**: Dashboard displays global company KPIs and metrics.

---

## 2. Implementation Safeguards

* **JWT Verification**: The user's role is embedded directly in the JWT payload. The backend authentication middleware decrypts this token and stores the user data in `req.user`.
* **Server-Side Enforcement**: **Never trust role-checks sent from the frontend.** The backend must always re-verify permissions and restrict Sequelize queries based on `req.user.role` and `req.user.id` on every protected endpoint.
* **Frontend UI Conditionally Rendered**: The client application uses `AuthContext` to check the current user's role, hiding or showing tabs (like User Management) and specific action buttons accordingly to ensure a clean user experience.
