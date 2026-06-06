import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const OrderLine = sequelize.define('OrderLine', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Orders',
      key: 'id'
    }
  },
  productName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  unitPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0.00
    }
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  }
}, {
  hooks: {
    beforeSave: (orderLine) => {
      orderLine.total = Number(orderLine.quantity) * Number(orderLine.unitPrice);
    },
    beforeValidate: (orderLine) => {
      orderLine.total = Number(orderLine.quantity) * Number(orderLine.unitPrice);
    }
  }
});

export default OrderLine;
