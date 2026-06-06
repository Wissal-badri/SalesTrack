import { Order, OrderLine, Client, User, sequelize } from '../models/index.js';

export const getOrders = async (req, res) => {
  const { role, id } = req.user;
  const { limit = 50, offset = 0, status, type, clientId } = req.query;

  let whereClause = {};

  if (role === 'COMMERCIAL') {
    whereClause.userId = id;
  } else if (role === 'MANAGER') {
    whereClause['$user.managerId$'] = id;
  }

  if (status) {
    whereClause.status = status;
  }

  if (type) {
    whereClause.type = type;
  }

  if (clientId) {
    whereClause.clientId = clientId;
  }

  try {
    const { count, rows } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Client,
          as: 'client',
          attributes: ['id', 'code', 'name', 'city']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'role', 'managerId']
        },
        {
          model: OrderLine,
          as: 'lines',
          attributes: ['id', 'productName', 'quantity', 'unitPrice', 'total']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      distinct: true // Required when using include with limit/offset to prevent incorrect count
    });

    return res.status(200).json({ total: count, data: rows });
  } catch (error) {
    console.error('Get orders error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getOrderById = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    const order = await Order.findByPk(id, {
      include: [
        { model: Client, as: 'client', attributes: ['id', 'code', 'name', 'city'] },
        { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'managerId'] },
        { model: OrderLine, as: 'lines', attributes: ['id', 'productName', 'quantity', 'unitPrice', 'total'] }
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (user.role === 'COMMERCIAL' && order.userId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    if (user.role === 'MANAGER' && order.user && order.user.managerId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    return res.status(200).json(order);
  } catch (error) {
    console.error('Get order by id error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const createOrder = async (req, res) => {
  const { clientId, type, status, lines } = req.body;
  const user = req.user;

  if (!clientId || !lines || !Array.isArray(lines) || lines.length === 0) {
    return res.status(400).json({ message: 'Client and at least one order line are required' });
  }

  // Validate lines format
  for (const line of lines) {
    if (!line.productName || !line.quantity || line.quantity < 1 || line.unitPrice === undefined || line.unitPrice < 0) {
      return res.status(400).json({ message: 'Invalid order lines format or values' });
    }
  }

  const transaction = await sequelize.transaction();

  try {
    const client = await Client.findByPk(clientId, { transaction });
    if (!client) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Client not found' });
    }

    // Role check for Client access
    if (user.role === 'COMMERCIAL' && client.assignedUserId !== user.id) {
      await transaction.rollback();
      return res.status(403).json({ message: 'Forbidden: Client not assigned to you' });
    }

    if (user.role === 'MANAGER') {
      const assignedCommercial = await User.findByPk(client.assignedUserId, { transaction });
      if (!assignedCommercial || assignedCommercial.managerId !== user.id) {
        await transaction.rollback();
        return res.status(403).json({ message: 'Forbidden: Client is not assigned to a commercial in your team' });
      }
    }

    // Create Order
    const newOrder = await Order.create({
      clientId,
      userId: user.id,
      type: type || 'commande',
      status: status || 'brouillon'
    }, { transaction });

    // Create Order Lines
    const orderLinesData = lines.map(line => ({
      orderId: newOrder.id,
      productName: line.productName,
      quantity: line.quantity,
      unitPrice: line.unitPrice
    }));

    await OrderLine.bulkCreate(orderLinesData, { transaction, validate: true });

    await transaction.commit();

    // Retrieve full order details
    const orderResponse = await Order.findByPk(newOrder.id, {
      include: [
        { model: Client, as: 'client', attributes: ['id', 'code', 'name'] },
        { model: OrderLine, as: 'lines' }
      ]
    });

    return res.status(201).json(orderResponse);
  } catch (error) {
    await transaction.rollback();
    console.error('Create order error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const user = req.user;

  if (!status) {
    return res.status(400).json({ message: 'Status is required' });
  }

  try {
    const order = await Order.findByPk(id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'managerId'] }]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (user.role === 'COMMERCIAL' && order.userId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    if (user.role === 'MANAGER' && order.user && order.user.managerId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    await order.update({ status });
    return res.status(200).json(order);
  } catch (error) {
    console.error('Update order status error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const deleteOrder = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    const order = await Order.findByPk(id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'managerId'] }]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (user.role === 'COMMERCIAL' && order.userId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    if (user.role === 'MANAGER' && order.user && order.user.managerId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    await order.destroy();
    return res.status(200).json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete order error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
