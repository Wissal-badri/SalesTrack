import express from 'express';
import { getClients, getClientById, createClient, updateClient, deleteClient } from '../controllers/clientController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getClients);
router.get('/:id', protect, getClientById);
router.post('/', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), createClient);
router.put('/:id', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), updateClient);
router.delete('/:id', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), deleteClient);

export default router;
