import { sequelize, Client, Visit, Order, OrderLine, User } from './models/index.js';
import { Op } from 'sequelize';

async function testControllerQueries() {
  const role = 'ADMIN';
  const id = 1;

  let clientWhere = {};
  let visitWhere = {};
  let orderWhere = {};

  // Total Revenue using OrderLine
  try {
    console.log('Running totalRevenue using OrderLine...');
    const revenueWhere = {
      ...orderWhere,
      status: { [Op.in]: ['validé', 'traité'] }
    };
    const revenueResult = await OrderLine.findOne({
      attributes: [
        [sequelize.fn('SUM', sequelize.col('OrderLine.total')), 'totalRevenue']
      ],
      include: [
        {
          model: Order,
          as: 'order',
          where: revenueWhere,
          attributes: [],
          include: role !== 'ADMIN' ? [
            {
              model: User,
              as: 'user',
              attributes: []
            }
          ] : []
        }
      ],
      raw: true
    });
    console.log('revenueResult (OrderLine approach):', revenueResult);
  } catch (err) {
    console.error('Error in revenueResult (OrderLine approach):', err);
  }

  // Monthly revenue using Order
  try {
    console.log('Running monthlyRevenue...');
    const revenueWhere = {
      ...orderWhere,
      status: { [Op.in]: ['validé', 'traité'] }
    };
    const monthlyRevenue = await Order.findAll({
      where: revenueWhere,
      attributes: [
        [sequelize.fn('DATE_FORMAT', sequelize.col('Order.createdAt'), '%Y-%m'), 'month'],
        [sequelize.fn('SUM', sequelize.col('lines.total')), 'revenue']
      ],
      include: [
        {
          model: OrderLine,
          as: 'lines',
          attributes: []
        },
        ...(role !== 'ADMIN' ? [
          {
            model: User,
            as: 'user',
            attributes: []
          }
        ] : [])
      ],
      group: [sequelize.fn('DATE_FORMAT', sequelize.col('Order.createdAt'), '%Y-%m')],
      order: [[sequelize.fn('DATE_FORMAT', sequelize.col('Order.createdAt'), '%Y-%m'), 'ASC']],
      raw: true
    });
    console.log('monthlyRevenue:', monthlyRevenue);
  } catch (err) {
    console.error('Error in monthlyRevenue:', err);
  }

  // Client Categories
  try {
    console.log('Running clientCategories...');
    const clientCategories = await Client.findAll({
      where: clientWhere,
      attributes: ['category', [sequelize.fn('COUNT', sequelize.col('Client.id')), 'count']],
      group: ['category'],
      include: role !== 'ADMIN' ? [
        {
          model: User,
          as: 'assignedUser',
          attributes: []
        }
      ] : [],
      raw: true
    });
    console.log('clientCategories:', clientCategories);
  } catch (err) {
    console.error('Error in clientCategories:', err);
  }

  process.exit(0);
}

testControllerQueries();
