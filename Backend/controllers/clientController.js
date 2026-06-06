import { Client, User } from '../models/index.js';
import { Op } from 'sequelize';

export const getClients = async (req, res) => {
  const { role, id } = req.user;
  const { search, status, limit = 50, offset = 0 } = req.query;

  let whereClause = {};

  // Role based filtering
  if (role === 'COMMERCIAL') {
    whereClause.assignedUserId = id;
  } else if (role === 'MANAGER') {
    // Manager sees clients assigned to commercials they manage
    whereClause['$assignedUser.managerId$'] = id;
  }

  // Filter by status
  if (status) {
    whereClause.status = status;
  }

  // Search by name, code or city
  if (search) {
    whereClause[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { code: { [Op.like]: `%${search}%` } },
      { city: { [Op.like]: `%${search}%` } }
    ];
  }

  try {
    const { count, rows } = await Client.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'assignedUser',
          attributes: ['id', 'firstName', 'lastName', 'role', 'managerId']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({ total: count, data: rows });
  } catch (error) {
    console.error('Get clients error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getClientById = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    const client = await Client.findByPk(id, {
      include: [{ model: User, as: 'assignedUser', attributes: ['id', 'firstName', 'lastName', 'managerId'] }]
    });

    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // Role verification
    if (user.role === 'COMMERCIAL' && client.assignedUserId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }
    if (user.role === 'MANAGER' && (!client.assignedUser || client.assignedUser.managerId !== user.id)) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    return res.status(200).json(client);
  } catch (error) {
    console.error('Get client by id error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const createClient = async (req, res) => {
  const user = req.user;
  const { code, name, city, canal, category, assignedUserId, status, notes } = req.body;

  if (!code || !name) {
    return res.status(400).json({ message: 'Code and Name are required' });
  }

  try {
    let finalAssignedUserId = assignedUserId;

    if (user.role === 'COMMERCIAL') {
      finalAssignedUserId = user.id;
    } else if (user.role === 'MANAGER') {
      // Validate that assigned commercial belongs to manager
      if (assignedUserId) {
        const assignedCommercial = await User.findByPk(assignedUserId);
        if (!assignedCommercial || assignedCommercial.managerId !== user.id) {
          return res.status(403).json({ message: 'Forbidden: Cannot assign client to a commercial outside your team' });
        }
      } else {
        finalAssignedUserId = user.id;
      }
    }

    const client = await Client.create({
      code,
      name,
      city,
      canal,
      category,
      assignedUserId: finalAssignedUserId,
      status: status || 'prospect',
      notes
    });

    return res.status(201).json(client);
  } catch (error) {
    console.error('Create client error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Client code must be unique' });
    }
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const updateClient = async (req, res) => {
  const { id } = req.params;
  const user = req.user;
  const { name, city, canal, category, assignedUserId, status, notes } = req.body;

  try {
    const client = await Client.findByPk(id, {
      include: [{ model: User, as: 'assignedUser', attributes: ['id', 'managerId'] }]
    });

    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // Role verification
    if (user.role === 'COMMERCIAL' && client.assignedUserId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }
    if (user.role === 'MANAGER' && (!client.assignedUser || client.assignedUser.managerId !== user.id)) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    let finalAssignedUserId = client.assignedUserId;
    if (user.role === 'ADMIN' || user.role === 'MANAGER') {
      if (assignedUserId !== undefined) {
        if (user.role === 'MANAGER' && assignedUserId) {
          const assignedCommercial = await User.findByPk(assignedUserId);
          if (!assignedCommercial || assignedCommercial.managerId !== user.id) {
            return res.status(403).json({ message: 'Forbidden: Cannot assign client to a commercial outside your team' });
          }
        }
        finalAssignedUserId = assignedUserId;
      }
    }

    await client.update({
      name: name || client.name,
      city: city !== undefined ? city : client.city,
      canal: canal !== undefined ? canal : client.canal,
      category: category !== undefined ? category : client.category,
      assignedUserId: finalAssignedUserId,
      status: status || client.status,
      notes: notes !== undefined ? notes : client.notes
    });

    // Fetch refreshed client with relations
    const updatedClient = await Client.findByPk(client.id, {
      include: [{ model: User, as: 'assignedUser', attributes: ['id', 'firstName', 'lastName'] }]
    });

    return res.status(200).json(updatedClient);
  } catch (error) {
    console.error('Update client error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const deleteClient = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    const client = await Client.findByPk(id, {
      include: [{ model: User, as: 'assignedUser', attributes: ['id', 'managerId'] }]
    });

    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    // Role verification
    if (user.role === 'COMMERCIAL' && client.assignedUserId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }
    if (user.role === 'MANAGER' && (!client.assignedUser || client.assignedUser.managerId !== user.id)) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    await client.destroy();
    return res.status(200).json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Delete client error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
