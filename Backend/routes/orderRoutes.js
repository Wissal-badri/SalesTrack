import express from 'express';
import { getOrders, getOrderById, createOrder, updateOrderStatus, deleteOrder } from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getOrders);
router.get('/:id', protect, getOrderById);
router.post('/', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), createOrder);
router.put('/:id/status', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), updateOrderStatus);
router.delete('/:id', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), deleteOrder);

export default router;
