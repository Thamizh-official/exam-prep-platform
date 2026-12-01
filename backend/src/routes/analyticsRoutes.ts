import express from 'express';
import { getPerformanceAnalytics } from '../controllers/analyticsController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.get('/', protect, getPerformanceAnalytics);

export default router;
