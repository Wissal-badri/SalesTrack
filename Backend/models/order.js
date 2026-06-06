import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Clients',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  type: {
    type: DataTypes.ENUM('commande', 'devis'),
    defaultValue: 'commande',
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('brouillon', 'en attente', 'validé', 'traité'),
    defaultValue: 'brouillon',
    allowNull: false
  }
});

export default Order;
