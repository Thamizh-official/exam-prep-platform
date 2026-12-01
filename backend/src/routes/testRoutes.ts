import express from 'express';
import { getQuestions, submitTest, getTestHistory, getTestDetails } from '../controllers/testController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.get('/questions', protect, getQuestions);
router.post('/submit', protect, submitTest);
router.get('/history', protect, getTestHistory);
router.get('/:id', protect, getTestDetails);

export default router;
