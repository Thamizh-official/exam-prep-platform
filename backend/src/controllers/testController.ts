import { Response } from 'express';
import Question from '../models/Question';
import TestRecord from '../models/TestRecord';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

// @desc    Get questions for tests
// @route   GET /api/tests/questions
// @access  Private
export const getQuestions = async (req: AuthRequest, res: Response) => {
  try {
    const { subject, topic, difficulty, limit = 10 } = req.query;

    const query: any = {};
    if (subject) query.subject = subject;
    if (topic) query.topic = topic;
    if (difficulty) query.difficulty = difficulty;

    const questions = await Question.aggregate([
      { $match: query },
      { $sample: { size: Number(limit) } }
    ]);

    res.json(questions);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Submit test responses and calculate analytics
// @route   POST /api/tests/submit
// @access  Private
export const submitTest = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });

    const { testType, subject, answers } = req.body; 
    // answers is an array of: { questionId: string, selectedAnswer: number, timeSpent: number }

    if (!testType || !answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: 'Invalid test submission' });
    }

    const questionIds = answers.map(a => a.questionId);
    const questions = await Question.find({ _id: { $in: questionIds } });

    let correctAnswersCount = 0;
    let totalTimeSpent = 0;
    const processedAnswers = answers.map(ans => {
      const q = questions.find(question => question._id.toString() === ans.questionId);
      const isCorrect = q ? q.correctAnswer === ans.selectedAnswer : false;
      
      if (isCorrect) {
        correctAnswersCount++;
      }
      totalTimeSpent += ans.timeSpent;

      return {
        questionId: ans.questionId,
        selectedAnswer: ans.selectedAnswer,
        timeSpent: ans.timeSpent,
        isCorrect
      };
    });

    const totalQuestions = answers.length;
    const score = correctAnswersCount * 4 - (totalQuestions - correctAnswersCount); // Standard marking: +4 for correct, -1 for incorrect
    const accuracy = totalQuestions > 0 ? (correctAnswersCount / totalQuestions) * 100 : 0;
    const averageSpeed = totalQuestions > 0 ? totalTimeSpent / totalQuestions : 0;

    const testRecord = await TestRecord.create({
      userId: req.user.id,
      testType,
      subject,
      score,
      totalQuestions,
      correctAnswers: correctAnswersCount,
      accuracy,
      averageSpeed,
      answers: processedAnswers
    });

    // Update user's study hours (add time spent in hours)
    const hoursSpent = totalTimeSpent / 3600;
    const user = await User.findById(req.user.id);
    if (user) {
      user.studyHours += hoursSpent;
      await user.save();
    }

    res.status(201).json({
      testRecordId: testRecord._id,
      score,
      totalQuestions,
      correctAnswers: correctAnswersCount,
      accuracy,
      averageSpeed,
      testRecord
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user's test records
// @route   GET /api/tests/history
// @access  Private
export const getTestHistory = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });

    const records = await TestRecord.find({ userId: req.user.id })
      .sort({ takenAt: -1 })
      .populate({ path: 'answers.questionId', select: 'text subject topic difficulty' });

    res.json(records);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get detailed test record by ID
// @route   GET /api/tests/:id
// @access  Private
export const getTestDetails = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });

    const record = await TestRecord.findById(req.params.id)
      .populate('answers.questionId');

    if (!record) {
      return res.status(404).json({ message: 'Test record not found' });
    }

    if (record.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view this record' });
    }

    res.json(record);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
