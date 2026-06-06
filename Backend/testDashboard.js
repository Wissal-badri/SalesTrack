import { sequelize, Client, Visit, Order, OrderLine, User } from './models/index.js';
import { Op } from 'sequelize';

async function testAdminDashboard() {
  const role = 'ADMIN';
  const id = 1;
  const clientWhere = {};
  const visitWhere = {};
  const orderWhere = {};

  try {
    const activeClientsCount = await Client.count({
      where: { ...clientWhere, status: 'actif' },
      include: []
    });
    console.log('activeClientsCount:', activeClientsCount);

    const monthlyRevenue = await Order.findAll({
      where: { ...orderWhere, status: { [Op.in]: ['validé', 'traité'] } },
      attributes: [
        [sequelize.fn('DATE_FORMAT', sequelize.col('Order.createdAt'), '%Y-%m'), 'month'],
        [sequelize.fn('SUM', sequelize.col('lines.total')), 'revenue']
      ],
      include: [
        { model: OrderLine, as: 'lines', attributes: [] }
      ],
      group: [sequelize.fn('DATE_FORMAT', sequelize.col('Order.createdAt'), '%Y-%m')],
      order: [[sequelize.fn('DATE_FORMAT', sequelize.col('Order.createdAt'), '%Y-%m'), 'ASC']],
      raw: true
    });
    console.log('monthlyRevenue:', monthlyRevenue);

  } catch (err) {
    console.error('Error:', err);
  }
  process.exit(0);
}

testAdminDashboard();
