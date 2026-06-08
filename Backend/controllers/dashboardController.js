import { Client, Visit, Order, OrderLine, User } from '../models/index.js';
import { sequelize } from '../models/index.js';
import { Op } from 'sequelize';

export const getDashboardStats = async (req, res) => {
  const { role, id } = req.user;

  // Scoping Client
  let clientWhere = {};
  let clientInclude = [];
  if (role === 'COMMERCIAL') {
    clientWhere.assignedUserId = id;
    clientInclude = [{ model: User, as: 'assignedUser', attributes: [] }];
  } else if (role === 'MANAGER') {
    clientInclude = [{ model: User, as: 'assignedUser', attributes: [], where: { managerId: id }, required: true }];
  }

  // Scoping Visit
  let visitWhere = {};
  let visitInclude = [];
  if (role === 'COMMERCIAL') {
    visitWhere.userId = id;
    visitInclude = [{ model: User, as: 'user', attributes: [] }];
  } else if (role === 'MANAGER') {
    visitInclude = [{ model: User, as: 'user', attributes: [], where: { managerId: id }, required: true }];
  }

  // Scoping Order
  let orderWhere = {};
  let orderInclude = [];
  if (role === 'COMMERCIAL') {
    orderWhere.userId = id;
    orderInclude = [{ model: User, as: 'user', attributes: [] }];
  } else if (role === 'MANAGER') {
    orderInclude = [{ model: User, as: 'user', attributes: [], where: { managerId: id }, required: true }];
  }

  try {
    // 1. Active Clients Count
    const activeClientsCount = await Client.count({
      where: {
        ...clientWhere,
        status: 'actif'
      },
      include: clientInclude
    });

    // Total Clients Count
    const totalClientsCount = await Client.count({
      where: clientWhere,
      include: clientInclude
    });

    // 2. Visits Count
    const totalVisitsCount = await Visit.count({
      where: visitWhere,
      include: visitInclude
    });

    // Visit status (commande vs non-commande)
    const visitsByStatus = await Visit.findAll({
      where: visitWhere,
      attributes: ['status', [sequelize.fn('COUNT', sequelize.col('Visit.id')), 'count']],
      group: ['status'],
      include: visitInclude
    });

    // 3. Orders Count
    const totalOrdersCount = await Order.count({
      where: orderWhere,
      include: orderInclude
    });

    // 4. Total Revenue (Validated / Traité orders)
    const revenueWhere = {
      status: { [Op.in]: ['validé', 'traité'] }
    };
    if (role === 'COMMERCIAL') {
      revenueWhere.userId = id;
    }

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
          required: true,
          include: role === 'MANAGER' ? [
            {
              model: User,
              as: 'user',
              attributes: [],
              where: { managerId: id },
              required: true
            }
          ] : (role === 'COMMERCIAL' ? [
            {
              model: User,
              as: 'user',
              attributes: []
            }
          ] : [])
        }
      ],
      raw: true
    });

    const totalRevenue = parseFloat(revenueResult?.totalRevenue || 0);

    // 5. Monthly Revenue Chart (last 6 months)
    const monthlyRevenue = await Order.findAll({
      where: {
        ...orderWhere,
        status: { [Op.in]: ['validé', 'traité'] }
      },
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
        ...(role === 'MANAGER' ? [
          {
            model: User,
            as: 'user',
            attributes: [],
            where: { managerId: id },
            required: true
          }
        ] : (role === 'COMMERCIAL' ? [
          {
            model: User,
            as: 'user',
            attributes: []
          }
        ] : []))
      ],
      group: [sequelize.fn('DATE_FORMAT', sequelize.col('Order.createdAt'), '%Y-%m')],
      order: [[sequelize.fn('DATE_FORMAT', sequelize.col('Order.createdAt'), '%Y-%m'), 'ASC']],
      raw: true
    });

    // 6. Client distribution by category
    const clientCategories = await Client.findAll({
      where: clientWhere,
      attributes: ['category', [sequelize.fn('COUNT', sequelize.col('Client.id')), 'count']],
      group: ['category'],
      include: clientInclude,
      raw: true
    });

    // 7. Commercial Performance rankings (Leaderboard)
    let commercialPerformance = [];
    if (role === 'ADMIN' || role === 'MANAGER') {
      const userWhere = { role: 'COMMERCIAL' };
      if (role === 'MANAGER') {
        userWhere.managerId = id;
      }
      
      const commercials = await User.findAll({
        where: userWhere,
        attributes: ['id', 'firstName', 'lastName'],
        include: [
          {
            model: Visit,
            as: 'visits',
            attributes: ['id']
          },
          {
            model: Order,
            as: 'orders',
            attributes: ['id', 'status'],
            include: [
              {
                model: OrderLine,
                as: 'lines',
                attributes: ['total']
              }
            ]
          }
        ]
      });

      commercialPerformance = commercials.map(comm => {
        const totalVisits = comm.visits ? comm.visits.length : 0;
        const totalRevenue = comm.orders ? comm.orders.reduce((acc, order) => {
          if (order.status === 'validé' || order.status === 'traité') {
            const orderTotal = order.lines ? order.lines.reduce((lineAcc, line) => lineAcc + parseFloat(line.total || 0), 0) : 0;
            return acc + orderTotal;
          }
          return acc;
        }, 0) : 0;

        return {
          id: comm.id,
          name: `${comm.firstName} ${comm.lastName}`,
          visits: totalVisits,
          revenue: parseFloat(totalRevenue.toFixed(2))
        };
      });
      // Sort by revenue descending
      commercialPerformance.sort((a, b) => b.revenue - a.revenue || b.visits - a.visits);
    }

    return res.status(200).json({
      kpis: {
        activeClients: activeClientsCount,
        totalClients: totalClientsCount,
        totalVisits: totalVisitsCount,
        totalOrders: totalOrdersCount,
        totalRevenue: totalRevenue
      },
      charts: {
        monthlyRevenue: monthlyRevenue.map(m => ({
          month: m.month,
          revenue: parseFloat(m.revenue || 0)
        })),
        visitsOutcome: visitsByStatus.map(v => ({
          status: v.status,
          count: parseInt(v.get('count') || 0)
        })),
        clientCategories: clientCategories.map(c => ({
          category: c.category || 'Non spécifié',
          count: parseInt(c.count || 0)
        })),
        commercialPerformance
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
