import express from 'express';
import { getResources, getResourceById, createResource } from '../controllers/resourceController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.get('/', getResources);
router.get('/:id', getResourceById);
router.post('/', protect, createResource);

export default router;
