import { Response } from 'express';
import TestRecord from '../models/TestRecord';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

// @desc    Get user performance analytics
// @route   GET /api/analytics
// @access  Private
export const getPerformanceAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });

    const records = await TestRecord.find({ userId: req.user.id })
      .populate('answers.questionId');

    const user = await User.findById(req.user.id);

    if (records.length === 0) {
      return res.json({
        totalTests: 0,
        averageAccuracy: 0,
        averageSpeed: 0,
        totalStudyHours: user ? user.studyHours : 0,
        subjectWise: {},
        topicWise: {},
        trends: [],
        recommendations: [
          'Take your first mock exam or practice test to generate personalized insights!',
          'Read the topic-wise study notes to begin your preparation.'
        ]
      });
    }

    let totalAccuracy = 0;
    let totalSpeed = 0;
    let totalQuestionsSolved = 0;
    let totalCorrectAnswers = 0;

    const subjectStats: { [key: string]: { total: number; correct: number; time: number; count: number } } = {};
    const topicStats: { [key: string]: { total: number; correct: number; time: number; count: number; subject: string } } = {};
    
    // Sort records in chronological order for trend analysis
    const sortedRecords = [...records].sort((a, b) => a.takenAt.getTime() - b.takenAt.getTime());
    const trends = sortedRecords.map(r => ({
      date: r.takenAt.toISOString().split('T')[0],
      score: r.score,
      accuracy: r.accuracy,
      speed: r.averageSpeed
    }));

    records.forEach(record => {
      totalAccuracy += record.accuracy;
      totalSpeed += record.averageSpeed;

      record.answers.forEach(ans => {
        const q = ans.questionId as any; // question is populated
        if (!q) return;

        totalQuestionsSolved++;
        if (ans.isCorrect) totalCorrectAnswers++;

        // Subject stats
        if (!subjectStats[q.subject]) {
          subjectStats[q.subject] = { total: 0, correct: 0, time: 0, count: 0 };
        }
        subjectStats[q.subject].total++;
        if (ans.isCorrect) subjectStats[q.subject].correct++;
        subjectStats[q.subject].time += ans.timeSpent;
        subjectStats[q.subject].count++;

        // Topic stats
        if (!topicStats[q.topic]) {
          topicStats[q.topic] = { total: 0, correct: 0, time: 0, count: 0, subject: q.subject };
        }
        topicStats[q.topic].total++;
        if (ans.isCorrect) topicStats[q.topic].correct++;
        topicStats[q.topic].time += ans.timeSpent;
        topicStats[q.topic].count++;
      });
    });

    const averageAccuracy = totalAccuracy / records.length;
    const averageSpeed = totalSpeed / records.length;

    // Formatting subject analytics
    const subjectWise = Object.keys(subjectStats).map(subject => {
      const stats = subjectStats[subject];
      return {
        subject,
        accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
        averageSpeed: stats.total > 0 ? stats.time / stats.total : 0,
        totalQuestions: stats.total
      };
    });

    // Formatting topic analytics
    const topicWise = Object.keys(topicStats).map(topic => {
      const stats = topicStats[topic];
      return {
        topic,
        subject: stats.subject,
        accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
        averageSpeed: stats.total > 0 ? stats.time / stats.total : 0,
        totalQuestions: stats.total
      };
    });

    // Generate Recommendations
    const recommendations: string[] = [];
    const weakTopics = topicWise.filter(t => t.accuracy < 60);
    const slowTopics = topicWise.filter(t => t.averageSpeed > 90); // slow if average is > 90s

    if (weakTopics.length > 0) {
      const topWeak = weakTopics.sort((a, b) => a.accuracy - b.accuracy).slice(0, 3);
      topWeak.forEach(w => {
        recommendations.push(`Accuracy in "${w.topic}" (${w.subject}) is ${w.accuracy.toFixed(1)}%. Focus on practicing Easy-Medium questions in this topic.`);
      });
    }

    if (slowTopics.length > 0) {
      const topSlow = slowTopics.sort((a, b) => b.averageSpeed - a.averageSpeed).slice(0, 2);
      topSlow.forEach(s => {
        recommendations.push(`You spend an average of ${s.averageSpeed.toFixed(0)} seconds on "${s.topic}" questions. Practice time-bound quizzes to improve speed.`);
      });
    }

    // Default suggestions if performance is generally good
    if (recommendations.length < 3) {
      recommendations.push('Maintain your streak and solve at least one adaptive mock test daily.');
      recommendations.push('Review bookmarked formulas and study notes for a quick memory refresh.');
    }

    res.json({
      totalTests: records.length,
      totalQuestionsSolved,
      correctQuestionsSolved: totalCorrectAnswers,
      averageAccuracy,
      averageSpeed,
      totalStudyHours: user ? user.studyHours : 0,
      streak: user ? user.streak : 0,
      subjectWise,
      topicWise,
      trends,
      recommendations
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
