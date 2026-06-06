---
trigger: always_on
---

# Security Rules

This document outlines all security rules and policies implemented in the SalesTrack project.

## 1. Authentication
* **JWT Authentication**: JWT tokens must be signed using the `JWT_SECRET` key.
* **Token Expiration**: Tokens will have an expiration time of **8 hours**.
* **Header Format**: Tokens must be sent in the client request header as:
  ```http
  Authorization: Bearer <token>
  ```
* **Protected Routes**: All API routes (under `/api/*`) must be protected by the authentication middleware except for:
  - `POST /api/auth/login` (Authentication endpoint)

## 2. Password Hashing
* **Bcrypt**: All user passwords must be hashed using `bcrypt` with a work factor of `saltRounds: 10`.
* **Storage & Transmission**: Plaintext passwords must **never** be stored in the database or returned in any API response.

## 3. Data Protection & Filtering
* **Role-Based Data Filtering**: Data must always be filtered server-side based on `req.user.role` and `req.user.id`. Client-side filtering is only for UI convenience.
* **Sensitive Fields Excluder**: Sensitive fields (like `password`, `JWT_SECRET`, etc.) must be explicitly excluded from queries or deleted from response objects before sending them back.
* **Environment Variables**: All secret values, connection strings, and configuration parameters must be stored in environment variables. Do not hardcode them.
* **Environment Files**: The `.env` file contains sensitive local credentials and **must never** be committed to version control. Always provide a `.env.example` file.

## 4. Input Validation
* **Request Body Validation**: All incoming request body fields must be validated before database operations:
  - Ensure all required fields exist.
  - Verify inputs match their expected type (e.g. email format, integer, enum lists).
  - Reject unexpected fields.

## 5. Cross-Origin Resource Sharing (CORS)
* **CORS Settings**: The backend CORS middleware must be configured to allow only the authorized frontend origin:
  - Allowed origin: `http://localhost:5173`
