import { Visit, Client, User } from '../models/index.js';

export const getVisits = async (req, res) => {
  const { role, id } = req.user;
  const { limit = 50, offset = 0, status, clientId } = req.query;

  let whereClause = {};

  if (role === 'COMMERCIAL') {
    whereClause.userId = id;
  } else if (role === 'MANAGER') {
    whereClause['$user.managerId$'] = id;
  }

  if (status) {
    whereClause.status = status;
  }

  if (clientId) {
    whereClause.clientId = clientId;
  }

  try {
    const { count, rows } = await Visit.findAndCountAll({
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
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['date', 'DESC'], ['createdAt', 'DESC']]
    });

    return res.status(200).json({ total: count, data: rows });
  } catch (error) {
    console.error('Get visits error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getVisitById = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    const visit = await Visit.findByPk(id, {
      include: [
        { model: Client, as: 'client', attributes: ['id', 'code', 'name'] },
        { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'managerId'] }
      ]
    });

    if (!visit) {
      return res.status(404).json({ message: 'Visit not found' });
    }

    if (user.role === 'COMMERCIAL' && visit.userId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    if (user.role === 'MANAGER' && visit.user && visit.user.managerId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    return res.status(200).json(visit);
  } catch (error) {
    console.error('Get visit by id error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const createVisit = async (req, res) => {
  const { clientId, date, purpose, comment, status, nonOrderReason, gpsLat, gpsLng } = req.body;
  const user = req.user;

  // Photo is required for COMMERCIAL role
  const hasPhotos = req.files && req.files.length > 0;
  if (user.role === 'COMMERCIAL' && !hasPhotos) {
    return res.status(400).json({ message: 'Au moins une photo de preuve est obligatoire pour enregistrer une visite.' });
  }

  if (!clientId || !purpose || !status) {
    return res.status(400).json({ message: 'Missing required fields: clientId, purpose, status' });
  }

  try {
    const client = await Client.findByPk(clientId);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    if (user.role === 'COMMERCIAL' && client.assignedUserId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Client not assigned to you' });
    }

    if (user.role === 'MANAGER') {
      const assignedCommercial = await User.findByPk(client.assignedUserId);
      if (!assignedCommercial || assignedCommercial.managerId !== user.id) {
        return res.status(403).json({ message: 'Forbidden: Client belongs to a team outside your supervision' });
      }
    }

    // Store relative paths for serving
    const folderName = req.uploadFolderName || '';
    const photoUrls = req.files ? req.files.map(file => `/uploads/visits/${folderName}/${file.filename}`) : [];
    
    const lat = gpsLat ? parseFloat(gpsLat) : null;
    const lng = gpsLng ? parseFloat(gpsLng) : null;

    const visit = await Visit.create({
      clientId,
      userId: user.id,
      date: date || new Date(),
      purpose,
      comment,
      status,
      nonOrderReason: status === 'non-commande' ? nonOrderReason : null,
      photoUrls,
      gpsLat: lat,
      gpsLng: lng
    });

    return res.status(201).json(visit);
  } catch (error) {
    console.error('Create visit error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const updateVisit = async (req, res) => {
  const { id } = req.params;
  const { date, purpose, comment, status, nonOrderReason } = req.body;
  const user = req.user;

  try {
    const visit = await Visit.findByPk(id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'managerId'] }]
    });

    if (!visit) {
      return res.status(404).json({ message: 'Visit not found' });
    }

    if (user.role === 'COMMERCIAL' && visit.userId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    if (user.role === 'MANAGER' && visit.user && visit.user.managerId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    // Process new uploaded photos if any
    const folderName = req.uploadFolderName || '';
    const newPhotos = req.files ? req.files.map(file => `/uploads/visits/${folderName}/${file.filename}`) : [];
    
    // Combine existing photos and new photos
    const currentPhotos = visit.photoUrls || [];
    const photoUrls = [...currentPhotos, ...newPhotos];

    await visit.update({
      date: date || visit.date,
      purpose: purpose || visit.purpose,
      comment: comment !== undefined ? comment : visit.comment,
      status: status || visit.status,
      nonOrderReason: status === 'non-commande' ? nonOrderReason : (status === 'commande' ? null : visit.nonOrderReason),
      photoUrls: photoUrls
    });

    const updatedVisit = await Visit.findByPk(visit.id, {
      include: [
        { model: Client, as: 'client', attributes: ['id', 'code', 'name'] },
        { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName'] }
      ]
    });

    return res.status(200).json(updatedVisit);
  } catch (error) {
    console.error('Update visit error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const deleteVisit = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  try {
    const visit = await Visit.findByPk(id, {
      include: [{ model: User, as: 'user', attributes: ['id', 'managerId'] }]
    });

    if (!visit) {
      return res.status(404).json({ message: 'Visit not found' });
    }

    if (user.role === 'COMMERCIAL' && visit.userId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    if (user.role === 'MANAGER' && visit.user && visit.user.managerId !== user.id) {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    await visit.destroy();
    return res.status(200).json({ message: 'Visit deleted successfully' });
  } catch (error) {
    console.error('Delete visit error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
