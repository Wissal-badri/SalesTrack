import { User } from '../models/index.js';

export const getUsers = async (req, res) => {
  const { role, id } = req.user;

  try {
    let users;
    if (role === 'ADMIN') {
      users = await User.findAll({
        attributes: { exclude: ['password'] },
        include: [{ model: User, as: 'manager', attributes: ['id', 'firstName', 'lastName'] }]
      });
    } else if (role === 'MANAGER') {
      // Manager can see their subordinate commercials
      users = await User.findAll({
        where: { managerId: id },
        attributes: { exclude: ['password'] }
      });
    } else {
      return res.status(403).json({ message: 'Forbidden: Access denied' });
    }

    return res.status(200).json(users);
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const createUser = async (req, res) => {
  const { firstName, lastName, email, password, role, managerId } = req.body;

  if (!firstName || !lastName || !email || !password || !role) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password,
      role,
      managerId: role === 'COMMERCIAL' ? (managerId || null) : null
    });

    const userResponse = {
      id: newUser.id,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
      role: newUser.role,
      managerId: newUser.managerId
    };

    return res.status(201).json(userResponse);
  } catch (error) {
    console.error('Create user error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, email, password, role, managerId } = req.body;

  try {
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updateData = {
      firstName: firstName || user.firstName,
      lastName: lastName || user.lastName,
      email: email || user.email,
      role: role || user.role,
      managerId: role === 'COMMERCIAL' ? (managerId !== undefined ? managerId : user.managerId) : null
    };

    if (password) {
      updateData.password = password;
    }

    // Direct save triggers Sequelize password hooks
    await user.update(updateData);

    const updatedUser = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [{ model: User, as: 'manager', attributes: ['id', 'firstName', 'lastName'] }]
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Update user error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting self
    if (req.user.id === user.id) {
      return res.status(400).json({ message: 'Cannot delete your own admin account' });
    }

    await user.destroy();
    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const profilePictureUrl = `/uploads/profiles/${req.file.filename}`;
    
    await user.update({ profilePicture: profilePictureUrl });

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('Upload profile picture error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};
