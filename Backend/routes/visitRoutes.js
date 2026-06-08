import express from 'express';
import { getVisits, getVisitById, createVisit, updateVisit, deleteVisit } from '../controllers/visitController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadVisitPhoto } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', protect, getVisits);
router.get('/:id', protect, getVisitById);

// POST: COMMERCIAL only creates visits, photos upload required via multipart/form-data
router.post('/', protect, authorize('COMMERCIAL'), uploadVisitPhoto.array('photos', 10), createVisit);

// PUT: COMMERCIAL only can update visits
router.put('/:id', protect, authorize('COMMERCIAL'), uploadVisitPhoto.array('photos', 10), updateVisit);

// DELETE: all roles can delete visits (RBAC enforced in controller)
router.delete('/:id', protect, deleteVisit);

export default router;
