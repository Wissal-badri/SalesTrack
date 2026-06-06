import express from 'express';
import { getVisits, getVisitById, createVisit, updateVisit, deleteVisit } from '../controllers/visitController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getVisits);
router.get('/:id', protect, getVisitById);
router.post('/', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), createVisit);
router.put('/:id', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), updateVisit);
router.delete('/:id', protect, authorize('ADMIN', 'MANAGER', 'COMMERCIAL'), deleteVisit);

export default router;
