import sequelize from '../config/database.js';
import User from './user.js';
import Client from './client.js';
import Visit from './visit.js';
import Order from './order.js';
import OrderLine from './orderLine.js';

// User <-> Client
User.hasMany(Client, { foreignKey: 'assignedUserId', as: 'clients' });
Client.belongsTo(User, { foreignKey: 'assignedUserId', as: 'assignedUser' });

// User <-> Visit
User.hasMany(Visit, { foreignKey: 'userId', as: 'visits' });
Visit.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User <-> Order
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User Self-referential (Manager <-> Commercial)
User.hasMany(User, { foreignKey: 'managerId', as: 'subordinates' });
User.belongsTo(User, { foreignKey: 'managerId', as: 'manager' });

// Client <-> Visit
Client.hasMany(Visit, { foreignKey: 'clientId', as: 'visits' });
Visit.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

// Client <-> Order
Client.hasMany(Order, { foreignKey: 'clientId', as: 'orders' });
Order.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

// Order <-> OrderLine
Order.hasMany(OrderLine, { foreignKey: 'orderId', as: 'lines', onDelete: 'CASCADE' });
OrderLine.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

export {
  sequelize,
  User,
  Client,
  Visit,
  Order,
  OrderLine
};
export default {
  sequelize,
  User,
  Client,
  Visit,
  Order,
  OrderLine
};
