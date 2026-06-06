import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Client = sequelize.define('Client', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  city: {
    type: DataTypes.STRING,
    allowNull: true
  },
  canal: {
    type: DataTypes.ENUM('ON-trade', 'OFF-trade'),
    allowNull: true
  },
  category: {
    type: DataTypes.ENUM('CHR', 'hotel', 'restaurant', 'cafe', 'epicerie', 'GMS', 'traditionnel'),
    allowNull: true
  },
  assignedUserId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('actif', 'inactif', 'prospect'),
    defaultValue: 'prospect',
    allowNull: false
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

export default Client;
