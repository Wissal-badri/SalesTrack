---
trigger: always_on
---

# Database Schema & Data Models

This document outlines the MySQL database schema and Sequelize ORM specifications for the SalesTrack project.

## 1. Schema Definitions

### User Table
Represents employees and users of the application.
- `id`: Primary Key (AUTO_INCREMENT)
- `firstName`: STRING (required)
- `lastName`: STRING (required)
- `email`: STRING (unique, required)
- `password`: STRING (hashed, required)
- `role`: ENUM (`ADMIN`, `MANAGER`, `COMMERCIAL`) (required)
- `managerId`: Foreign Key linking to `User.id` (nullable, for COMMERCIAL to MANAGER reports)
- `createdAt`: DATE
- `updatedAt`: DATE

### Client Table
Represents prospects and registered business clients.
- `id`: Primary Key (AUTO_INCREMENT)
- `code`: STRING (unique code)
- `name`: STRING (required)
- `city`: STRING
- `canal`: ENUM (`ON-trade`, `OFF-trade`)
- `category`: ENUM (`CHR`, `hotel`, `restaurant`, `cafe`, `epicerie`, `GMS`, `traditionnel`)
- `assignedUserId`: Foreign Key linking to `User.id` (commercial in charge)
- `status`: ENUM (`actif`, `inactif`, `prospect`) (default: `prospect`)
- `notes`: TEXT (optional)
- `createdAt`: DATE
- `updatedAt`: DATE

### Visit Table
Logs interactions, appointments, and commercial visits.
- `id`: Primary Key (AUTO_INCREMENT)
- `clientId`: Foreign Key linking to `Client.id` (required)
- `userId`: Foreign Key linking to `User.id` (commercial performing the visit, required)
- `date`: DATEONLY (default: Current Date)
- `purpose`: ENUM (`prise de commande`, `suivi client`, `recouvrement`, `visibilité marque`, `implantation produit`, `négociation`, `livraison`, `relance`, `autre`)
- `comment`: TEXT
- `status`: ENUM (`commande`, `non-commande`)
- `nonOrderReason`: ENUM (`stock non écoulé`, `prix trop élevé`, `client absent`, `trop de stock`, `baisse activité`, `changement fournisseur`, `attente validation`, `problème livraison`, `autre`) (nullable, filled if status is `non-commande`)
- `createdAt`: DATE
- `updatedAt`: DATE

### Order Table
Represents quotes and official orders.
- `id`: Primary Key (AUTO_INCREMENT)
- `clientId`: Foreign Key linking to `Client.id` (required)
- `userId`: Foreign Key linking to `User.id` (commercial creating order, required)
- `type`: ENUM (`commande`, `devis`) (default: `commande`)
- `status`: ENUM (`brouillon`, `en attente`, `validé`, `traité`) (default: `brouillon`)
- `createdAt`: DATE
- `updatedAt`: DATE

### OrderLine Table
Represents line items within a parent order.
- `id`: Primary Key (AUTO_INCREMENT)
- `orderId`: Foreign Key linking to `Order.id` (required)
- `productName`: STRING (required)
- `quantity`: INTEGER (required)
- `unitPrice`: DECIMAL(10, 2) (required)
- `total`: DECIMAL(10, 2) (automatically computed as `quantity * unitPrice`)
- `createdAt`: DATE
- `updatedAt`: DATE

---

## 2. Model Associations (Sequelize)

* **User Associations**:
  - `User.hasMany(Client, { foreignKey: 'assignedUserId' })`
  - `User.hasMany(Visit, { foreignKey: 'userId' })`
  - `User.hasMany(Order, { foreignKey: 'userId' })`
  - `User.hasMany(User, { as: 'subordinates', foreignKey: 'managerId' })`
  - `User.belongsTo(User, { as: 'manager', foreignKey: 'managerId' })`

* **Client Associations**:
  - `Client.belongsTo(User, { as: 'assignedUser', foreignKey: 'assignedUserId' })`
  - `Client.hasMany(Visit, { foreignKey: 'clientId' })`
  - `Client.hasMany(Order, { foreignKey: 'clientId' })`

* **Visit Associations**:
  - `Visit.belongsTo(Client, { foreignKey: 'clientId' })`
  - `Visit.belongsTo(User, { foreignKey: 'userId' })`

* **Order Associations**:
  - `Order.belongsTo(Client, { foreignKey: 'clientId' })`
  - `Order.belongsTo(User, { foreignKey: 'userId' })`
  - `Order.hasMany(OrderLine, { foreignKey: 'orderId', onDelete: 'CASCADE' })`

* **OrderLine Associations**:
  - `OrderLine.belongsTo(Order, { foreignKey: 'orderId' })`
