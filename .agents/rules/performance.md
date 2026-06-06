---
trigger: always_on
---

# Performance Rules

This document outlines the performance standards and rules for both the backend and frontend of SalesTrack.

## 1. Database & Queries (Sequelize)
* **Indexes**: Always create database indexes on frequently queried/joined fields:
  - `clientId`
  - `userId`
  - `assignedUserId`
  - `createdAt`
* **Non-blocking Operations**: Always use `async/await` for database interactions. Avoid synchronous blocking code on the main event loop.
* **Select Specific Attributes**: Minimize data payload sizes. Only query necessary fields from the database by using the Sequelize `attributes: [...]` option. Do not select or return whole models with all columns if they are not required.
* **Pagination**: Implement cursor-based or limit-offset pagination on list endpoints that return large datasets. Use a default limit of `50` records.

## 2. Frontend Optimizations (React)
* **Memoization**: Use `React.memo` and `useCallback` for complex components or elements that accept many props, to prevent unnecessary parent-driven re-renders.
* **Render Minimization**: Ensure `useEffect` dependencies are clean and precise. Avoid triggering state changes that lead to cascading re-renders.
* **HTTP Client**: Use `axios` for all API calls. Maintain a single, global Axios instance configured with:
  - `baseURL` (e.g. `http://localhost:5000/api`)
  - Request interceptors to automatically append the JWT token to the `Authorization` header.
  - Consistent error handling response interceptors.
