import express from 'express';
import { getUsers, createUser, updateUser, deleteUser, uploadProfilePicture } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadProfilePhoto } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Route for any authenticated user to update their own profile picture
router.put('/profile-picture', protect, uploadProfilePhoto.single('profilePicture'), uploadProfilePicture);

router.get('/', protect, authorize('ADMIN', 'MANAGER'), getUsers);
router.post('/', protect, authorize('ADMIN'), createUser);
router.put('/:id', protect, authorize('ADMIN'), updateUser);
router.delete('/:id', protect, authorize('ADMIN'), deleteUser);

export default router;
