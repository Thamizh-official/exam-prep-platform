import type { User, Question, TestRecord, Resource, AnalyticsData, ExamCategoryConfig } from '../types';
import { COMPREHENSIVE_QUESTIONS, EXAM_CATEGORIES } from '../data/examData';
import { getFullCategoryQuestions } from '../data/questionGenerator';

const API_BASE = 'http://localhost:5000/api';
let useMock = true; // Toggle for mock data vs live backend

// Token utility
const getHeaders = () => {
  const token = localStorage.getItem('exam_prep_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

// -------------------------------------------------------------
// SEED MOCK DATA FOR LOCALSTORAGE
// -------------------------------------------------------------
const MOCK_QUESTIONS: Question[] = [
  {
    _id: 'q1',
    text: 'If a work can be completed by 10 men in 12 days, in how many days can 15 men complete the same work?',
    options: ['6 days', '8 days', '10 days', '12 days'],
    correctAnswer: 1,
    subject: 'Quantitative Aptitude',
    topic: 'Time and Work',
    difficulty: 'Easy',
    explanation: 'Using the formula M1 * D1 = M2 * D2: 10 * 12 = 15 * D2 => 120 = 15 * D2 => D2 = 120 / 15 = 8 days.'
  },
  {
    _id: 'q2',
    text: 'What is the next number in the series: 3, 5, 9, 17, 33, ...?',
    options: ['48', '50', '65', '68'],
    correctAnswer: 2,
    subject: 'Logical Reasoning',
    topic: 'Number Series',
    difficulty: 'Easy',
    explanation: 'The pattern is that the difference between consecutive terms doubles: +2, +4, +8, +16. The next term increases by +32: 33 + 32 = 65.'
  },
  {
    _id: 'q3',
    text: 'Choose the word that is most nearly opposite in meaning to: OBSTINATE',
    options: ['Stubborn', 'Flexible', 'Rigid', 'Dogmatic'],
    correctAnswer: 1,
    subject: 'Verbal Ability',
    topic: 'Antonyms',
    difficulty: 'Medium',
    explanation: 'Obstinate means stubbornly refusing to change one\'s opinion or course of action. Flexible is the opposite, meaning cooperative or yielding.'
  },
  {
    _id: 'q4',
    text: 'What is the time complexity of searching an element in a balanced Binary Search Tree (BST) in the worst case?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctAnswer: 1,
    subject: 'Technical',
    topic: 'Data Structures',
    difficulty: 'Medium',
    explanation: 'In a balanced BST, the height is log n. A search path takes at most the height of the tree, giving O(log n).'
  },
  {
    _id: 'q5',
    text: 'A sum of money doubles itself in 8 years at simple interest. What is the annual rate of simple interest?',
    options: ['10%', '12.5%', '15%', '20%'],
    correctAnswer: 1,
    subject: 'Quantitative Aptitude',
    topic: 'Simple Interest',
    difficulty: 'Medium',
    explanation: 'Simple Interest (SI) = Principal (P) in 8 years. SI = P * R * T / 100 => P = P * R * 8 / 100 => R = 12.5%.'
  },
  {
    _id: 'q6',
    text: 'Point A is 5m West of B. C is 5m North of B. D is 5m East of C. In which direction is D with respect to B?',
    options: ['North-East', 'North-West', 'South-East', 'South-West'],
    correctAnswer: 0,
    subject: 'Logical Reasoning',
    topic: 'Directions',
    difficulty: 'Medium',
    explanation: 'With B at coordinate (0,0), C is at (0,5), and D is at (5,5). Relative to B, D is in the North-East direction.'
  },
  {
    _id: 'q7',
    text: 'Find the correctly spelt word from the options below:',
    options: ['Accomodate', 'Acommodate', 'Accommodate', 'Acomodate'],
    correctAnswer: 2,
    subject: 'Verbal Ability',
    topic: 'Spelling Check',
    difficulty: 'Easy',
    explanation: 'The correct spelling is "Accommodate" (double c, double m).'
  },
  {
    _id: 'q8',
    text: 'Which of the following sorting algorithms is NOT stable in its standard implementation?',
    options: ['Merge Sort', 'Insertion Sort', 'Bubble Sort', 'Quick Sort'],
    correctAnswer: 3,
    subject: 'Technical',
    topic: 'Sorting Algorithms',
    difficulty: 'Hard',
    explanation: 'Quick Sort is not stable because swaps can change the relative order of identical elements.'
  },
  {
    _id: 'q9',
    text: 'Find the odd one out: 27, 64, 125, 144, 216',
    options: ['27', '64', '125', '144'],
    correctAnswer: 3,
    subject: 'Logical Reasoning',
    topic: 'Odd One Out',
    difficulty: 'Easy',
    explanation: '27 (3³), 64 (4³), 125 (5³), and 216 (6³) are perfect cubes. 144 (12²) is a perfect square but not a cube.'
  },
  {
    _id: 'q10',
    text: 'What is the value of 25% of 80 + 50% of 40?',
    options: ['20', '30', '40', '50'],
    correctAnswer: 2,
    subject: 'Quantitative Aptitude',
    topic: 'Percentages',
    difficulty: 'Easy',
    explanation: '25% of 80 = 20. 50% of 40 = 20. 20 + 20 = 40.'
  }
];

const MOCK_RESOURCES: Resource[] = [
  {
    _id: 'r1',
    title: 'Quick Guide to Time and Work Problems',
    subject: 'Quantitative Aptitude',
    topic: 'Time and Work',
    type: 'note',
    content: `### Core Formulas\n\n1. **Work Done = Time Taken × Rate of Work**\n2. **If A does a job in x days**, A's 1-day work = $1/x$.\n3. **If A and B work together**, their 1-day work = $1/x + 1/y = (x+y)/(xy)$.\n4. **Man-Days Formula**: $M_1 \\times D_1 \\times H_1 / W_1 = M_2 \\times D_2 \\times H_2 / W_2$.\n\n### Practical Example\n*Question*: A takes 10 days and B takes 15 days to finish a task. How long if they work together?\n*Solution*: Combined 1-day work = $1/10 + 1/15 = 5/30 = 1/6$. Thus, they take **6 days** working together.`,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'r2',
    title: 'Common Logical Reasoning Patterns',
    subject: 'Logical Reasoning',
    topic: 'Number Series',
    type: 'note',
    content: `### Types of Series Patterns\n\n1. **Arithmetic Series**: Constant differences. e.g., 2, 5, 8, 11 (d=3)\n2. **Geometric Series**: Constant ratios. e.g., 3, 6, 12, 24 (r=2)\n3. **Square/Cube Series**: Sequences of square/cube values. e.g., 1, 4, 9, 16, 25\n4. **Fibonacci-style**: Current term is sum of prior terms. e.g., 1, 1, 2, 3, 5, 8\n5. **Prime Numbers**: Sequence of primes. e.g., 2, 3, 5, 7, 11, 13, 17`,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'r3',
    title: 'GATE CS 2024 General Aptitude Paper',
    subject: 'General Aptitude',
    topic: 'PYQ',
    type: 'pyq',
    year: 2024,
    content: 'Previous year question paper for GATE Computer Science 2024, General Aptitude Section. Includes 10 multiple-choice questions testing Verbal, Quantitative, and Spatial Aptitude.',
    fileUrl: 'https://example.com/gate_cs_2024_aptitude.pdf',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'r4',
    title: 'UPSC CSAT 2023 Solved Paper',
    subject: 'General Aptitude',
    topic: 'PYQ',
    type: 'pyq',
    year: 2023,
    content: 'UPSC Civil Services Aptitude Test (CSAT) 2023 exam paper. Contains quantitative questions, logical sequencing, and reading comprehensions with step-by-step solutions.',
    fileUrl: 'https://example.com/upsc_csat_2023.pdf',
    createdAt: new Date().toISOString()
  }
];

const initializeMockDatabase = () => {
  const version = localStorage.getItem('mock_version_key');
  if (version !== 'v3' || !localStorage.getItem('mock_questions')) {
    // Combine questions
    const allQuestions = [...COMPREHENSIVE_QUESTIONS, ...MOCK_QUESTIONS];
    localStorage.setItem('mock_questions', JSON.stringify(allQuestions));
    localStorage.setItem('mock_resources', JSON.stringify(MOCK_RESOURCES));
    localStorage.setItem('mock_version_key', 'v3');
  }
};

initializeMockDatabase();

// Helper to calculate analytics from list of records
const computeAnalytics = (records: TestRecord[], user: User): AnalyticsData => {
  if (records.length === 0) {
    return {
      totalTests: 0,
      totalQuestionsSolved: 0,
      correctQuestionsSolved: 0,
      averageAccuracy: 0,
      averageSpeed: 0,
      totalStudyHours: user.studyHours,
      streak: user.streak,
      subjectWise: [],
      topicWise: [],
      trends: [],
      recommendations: [
        'Take your first mock exam or practice test to generate personalized insights!',
        'Read the topic-wise study notes to begin your preparation.'
      ]
    };
  }

  const questions = JSON.parse(localStorage.getItem('mock_questions') || '[]');

  let totalAccuracy = 0;
  let totalSpeed = 0;
  let totalQuestionsSolved = 0;
  let totalCorrect = 0;

  const subjectMap: Record<string, { total: number; correct: number; time: number }> = {};
  const topicMap: Record<string, { total: number; correct: number; time: number; subject: string }> = {};

  const trends = records.map(r => ({
    date: r.takenAt.split('T')[0],
    score: r.score,
    accuracy: r.accuracy,
    speed: r.averageSpeed
  })).reverse();

  records.forEach(record => {
    totalAccuracy += record.accuracy;
    totalSpeed += record.averageSpeed;

    record.answers.forEach(ans => {
      totalQuestionsSolved++;
      if (ans.isCorrect) totalCorrect++;

      const q = questions.find((question: Question) => question._id === ans.questionId) || {
        subject: record.subject || 'General Aptitude',
        topic: 'General'
      };

      if (!subjectMap[q.subject]) {
        subjectMap[q.subject] = { total: 0, correct: 0, time: 0 };
      }
      subjectMap[q.subject].total++;
      if (ans.isCorrect) subjectMap[q.subject].correct++;
      subjectMap[q.subject].time += ans.timeSpent;

      if (!topicMap[q.topic]) {
        topicMap[q.topic] = { total: 0, correct: 0, time: 0, subject: q.subject };
      }
      topicMap[q.topic].total++;
      if (ans.isCorrect) topicMap[q.topic].correct++;
      topicMap[q.topic].time += ans.timeSpent;
    });
  });

  const subjectWise = Object.keys(subjectMap).map(subject => ({
    subject,
    accuracy: (subjectMap[subject].correct / subjectMap[subject].total) * 100,
    averageSpeed: subjectMap[subject].time / subjectMap[subject].total,
    totalQuestions: subjectMap[subject].total
  }));

  const topicWise = Object.keys(topicMap).map(topic => ({
    topic,
    subject: topicMap[topic].subject,
    accuracy: (topicMap[topic].correct / topicMap[topic].total) * 100,
    averageSpeed: topicMap[topic].time / topicMap[topic].total,
    totalQuestions: topicMap[topic].total
  }));

  // Recommendations
  const recommendations: string[] = [];
  const weakTopics = topicWise.filter(t => t.accuracy < 60);
  const slowTopics = topicWise.filter(t => t.averageSpeed > 30); // 30s is benchmark

  if (weakTopics.length > 0) {
    weakTopics.slice(0, 3).forEach(w => {
      recommendations.push(`Accuracy in "${w.topic}" (${w.subject}) is ${w.accuracy.toFixed(1)}%. Focus on practicing Easy-Medium questions in this topic.`);
    });
  }

  if (slowTopics.length > 0) {
    slowTopics.slice(0, 2).forEach(s => {
      recommendations.push(`You spend an average of ${s.averageSpeed.toFixed(0)}s on "${s.topic}" questions. Practice time-bound quizzes to improve speed.`);
    });
  }

  if (recommendations.length < 3) {
    recommendations.push('Maintain your study streak and solve at least one adaptive mock test daily.');
    recommendations.push('Review bookmarked formulas and study notes for a quick memory refresh.');
  }

  return {
    totalTests: records.length,
    totalQuestionsSolved,
    correctQuestionsSolved: totalCorrect,
    averageAccuracy: totalAccuracy / records.length,
    averageSpeed: totalSpeed / records.length,
    totalStudyHours: user.studyHours,
    streak: user.streak,
    subjectWise,
    topicWise,
    trends,
    recommendations
  };
};

// Seed initial historical records if needed so charts are populated
const seedMockHistory = (userId: string) => {
  const historyKey = `mock_history_${userId}`;
  if (!localStorage.getItem(historyKey)) {
    const historicalRecords: TestRecord[] = [
      {
        _id: 'rec1',
        userId,
        testType: 'mock',
        subject: 'General Aptitude',
        score: 16,
        totalQuestions: 5,
        correctAnswers: 4,
        accuracy: 80,
        averageSpeed: 18,
        answers: [
          { questionId: 'q1', selectedAnswer: 1, timeSpent: 12, isCorrect: true },
          { questionId: 'q2', selectedAnswer: 2, timeSpent: 22, isCorrect: true },
          { questionId: 'q3', selectedAnswer: 0, timeSpent: 15, isCorrect: false }, // wrong (obstinate)
          { questionId: 'q5', selectedAnswer: 1, timeSpent: 25, isCorrect: true },
          { questionId: 'q10', selectedAnswer: 2, timeSpent: 16, isCorrect: true }
        ],
        takenAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        _id: 'rec2',
        userId,
        testType: 'practice',
        subject: 'Logical Reasoning',
        score: 11,
        totalQuestions: 4,
        correctAnswers: 3,
        accuracy: 75,
        averageSpeed: 21,
        answers: [
          { questionId: 'q2', selectedAnswer: 2, timeSpent: 18, isCorrect: true },
          { questionId: 'q6', selectedAnswer: 0, timeSpent: 28, isCorrect: true },
          { questionId: 'q9', selectedAnswer: 2, timeSpent: 14, isCorrect: false }, // wrong (odd one out)
          { questionId: 'q6', selectedAnswer: 0, timeSpent: 25, isCorrect: true }
        ],
        takenAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        _id: 'rec3',
        userId,
        testType: 'mock',
        subject: 'Technical',
        score: 6,
        totalQuestions: 3,
        correctAnswers: 2,
        accuracy: 66.6,
        averageSpeed: 24,
        answers: [
          { questionId: 'q4', selectedAnswer: 1, timeSpent: 30, isCorrect: true },
          { questionId: 'q8', selectedAnswer: 2, timeSpent: 22, isCorrect: false }, // wrong (sorting)
          { questionId: 'q4', selectedAnswer: 1, timeSpent: 20, isCorrect: true }
        ],
        takenAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    localStorage.setItem(historyKey, JSON.stringify(historicalRecords));
  }
};

// -------------------------------------------------------------
// API CLIENT
// -------------------------------------------------------------
export const api = {
  // Check backend server connection
  async checkConnection(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 300);
      const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        useMock = false;
        console.log('Connected to backend API. Using live data.');
        return true;
      }
    } catch (e) {
      // Offline fallback
    }
    useMock = true;
    return false;
  },

  // Auth APIs
  auth: {
    async register(name: string, email: string, password: string, targetExam: string): Promise<{ token: string; user: User }> {
      if (useMock) {
        const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
        if (users.find((u: any) => u.email === email)) {
          throw new Error('User already exists');
        }

        const newUser: User = {
          id: `u_${Date.now()}`,
          name,
          email,
          targetExam,
          streak: 1,
          studyHours: 1.5 // seed initial study time
        };

        users.push({ ...newUser, password });
        localStorage.setItem('mock_users', JSON.stringify(users));
        localStorage.setItem('exam_prep_token', `mock_token_${newUser.id}`);
        localStorage.setItem('exam_prep_user', JSON.stringify(newUser));
        
        seedMockHistory(newUser.id); // Seed chart data!
        
        return { token: `mock_token_${newUser.id}`, user: newUser };
      }

      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, targetExam })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Registration failed');
      }
      const data = await res.json();
      localStorage.setItem('exam_prep_token', data.token);
      localStorage.setItem('exam_prep_user', JSON.stringify(data.user));
      return data;
    },

    async login(email: string, password: string): Promise<{ token: string; user: User }> {
      if (useMock) {
        const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
        const found = users.find((u: any) => u.email === email && u.password === password);
        
        if (!found) {
          // Setup a default demo account if they input test/test
          if (email === 'demo@exam.com' && password === 'password') {
            const demoUser: User = {
              id: 'demo_user',
              name: 'Demo Aspirant',
              email: 'demo@exam.com',
              targetExam: 'GATE CS',
              streak: 4,
              studyHours: 4.8
            };
            localStorage.setItem('exam_prep_token', 'mock_token_demo_user');
            localStorage.setItem('exam_prep_user', JSON.stringify(demoUser));
            seedMockHistory('demo_user');
            return { token: 'mock_token_demo_user', user: demoUser };
          }
          throw new Error('Invalid credentials');
        }

        const user: User = {
          id: found.id,
          name: found.name,
          email: found.email,
          targetExam: found.targetExam,
          streak: found.streak + 1,
          studyHours: found.studyHours
        };

        localStorage.setItem('exam_prep_token', `mock_token_${user.id}`);
        localStorage.setItem('exam_prep_user', JSON.stringify(user));
        seedMockHistory(user.id);

        return { token: `mock_token_${user.id}`, user };
      }

      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Login failed');
      }
      const data = await res.json();
      localStorage.setItem('exam_prep_token', data.token);
      localStorage.setItem('exam_prep_user', JSON.stringify(data.user));
      return data;
    },

    getProfile(): User | null {
      const userStr = localStorage.getItem('exam_prep_user');
      return userStr ? JSON.parse(userStr) : null;
    },

    logout() {
      localStorage.removeItem('exam_prep_token');
      localStorage.removeItem('exam_prep_user');
    },

    async updateProfile(updates: Partial<User>): Promise<User> {
      const currentUser = this.getProfile();
      if (!currentUser) throw new Error('Not logged in');

      const updated = { ...currentUser, ...updates };

      if (useMock) {
        localStorage.setItem('exam_prep_user', JSON.stringify(updated));
        // Update in mock_users list too
        const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
        const idx = users.findIndex((u: any) => u.id === currentUser.id);
        if (idx !== -1) {
          users[idx] = { ...users[idx], ...updates };
          localStorage.setItem('mock_users', JSON.stringify(users));
        }
        return updated;
      }

      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(updates)
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to update profile');
      }
      const data = await res.json();
      localStorage.setItem('exam_prep_user', JSON.stringify(data));
      return data;
    }
  },

  // Test and Question APIs
  tests: {
    async getExamCategories(): Promise<ExamCategoryConfig[]> {
      return EXAM_CATEGORIES;
    },

    async getQuestions(
      subject?: string, 
      topic?: string, 
      difficulty?: string, 
      limit = 10,
      examCategory?: string,
      onlyRepeated?: boolean
    ): Promise<Question[]> {
      if (useMock) {
        let qs: Question[] = [];

        if (examCategory && examCategory !== 'all') {
          qs = [...getFullCategoryQuestions(examCategory)];
        } else {
          // Combine from all categories
          EXAM_CATEGORIES.forEach(cat => {
            qs.push(...getFullCategoryQuestions(cat.name).slice(0, 150));
          });
        }

        if (onlyRepeated) {
          qs = qs.filter(q => q.isRepeated);
        }

        if (subject && subject !== 'All Subjects') {
          qs = qs.filter(q => q.subject === subject);
        }
        if (topic) {
          qs = qs.filter(q => q.topic === topic);
        }
        if (difficulty && difficulty !== 'All') {
          qs = qs.filter(q => q.difficulty === difficulty);
        }
        
        // Return a shuffled sample
        return qs.sort(() => 0.5 - Math.random()).slice(0, limit);
      }

      const params = new URLSearchParams();
      if (subject && subject !== 'All Subjects') params.append('subject', subject);
      if (topic) params.append('topic', topic);
      if (difficulty) params.append('difficulty', difficulty);
      if (examCategory) params.append('examCategory', examCategory);
      if (onlyRepeated) params.append('onlyRepeated', 'true');
      params.append('limit', limit.toString());

      const res = await fetch(`${API_BASE}/tests/questions?${params.toString()}`, {
        headers: getHeaders()
      });
      if (!res.ok) throw new Error('Failed to fetch questions');
      return res.json();
    },

    async submitTest(testType: 'mock' | 'practice', subject: string, answers: { questionId: string; selectedAnswer: number; timeSpent: number }[]): Promise<TestRecord> {
      const user = api.auth.getProfile();
      if (!user) throw new Error('Not authenticated');

      if (useMock) {
        let pool: Question[] = JSON.parse(localStorage.getItem('mock_questions') || '[]');
        if (subject) {
          pool = [...pool, ...getFullCategoryQuestions(subject)];
        }
        EXAM_CATEGORIES.forEach(c => {
          pool = [...pool, ...getFullCategoryQuestions(c.name).slice(0, 50)];
        });

        let correctCount = 0;
        let totalTime = 0;

        const processedAnswers = answers.map(ans => {
          const q = pool.find(question => question._id === ans.questionId);
          const isCorrect = q ? q.correctAnswer === ans.selectedAnswer : false;
          if (isCorrect) correctCount++;
          totalTime += ans.timeSpent;

          return {
            questionId: ans.questionId,
            selectedAnswer: ans.selectedAnswer,
            timeSpent: ans.timeSpent,
            isCorrect
          };
        });

        const score = correctCount * 4 - (answers.length - correctCount); // standard GATE scoring (+4, -1)
        const accuracy = (correctCount / answers.length) * 100;
        const averageSpeed = totalTime / answers.length;

        const newRecord: TestRecord = {
          _id: `rec_${Date.now()}`,
          userId: user.id,
          testType,
          subject,
          score,
          totalQuestions: answers.length,
          correctAnswers: correctCount,
          accuracy,
          averageSpeed,
          answers: processedAnswers,
          takenAt: new Date().toISOString()
        };

        const historyKey = `mock_history_${user.id}`;
        const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
        history.unshift(newRecord);
        localStorage.setItem(historyKey, JSON.stringify(history));

        // Update study hours
        const hourAddition = totalTime / 3600;
        await api.auth.updateProfile({ studyHours: user.studyHours + hourAddition });

        return newRecord;
      }

      const res = await fetch(`${API_BASE}/tests/submit`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ testType, subject, answers })
      });
      if (!res.ok) throw new Error('Failed to submit test');
      const data = await res.json();
      
      // Update local profile studyHours
      const profile = api.auth.getProfile();
      if (profile && data.testRecord) {
        const timeSum = answers.reduce((acc, current) => acc + current.timeSpent, 0);
        profile.studyHours += (timeSum / 3600);
        localStorage.setItem('exam_prep_user', JSON.stringify(profile));
      }
      
      return data.testRecord;
    },

    async getHistory(): Promise<TestRecord[]> {
      const user = api.auth.getProfile();
      if (!user) throw new Error('Not authenticated');

      if (useMock) {
        const historyKey = `mock_history_${user.id}`;
        return JSON.parse(localStorage.getItem(historyKey) || '[]');
      }

      const res = await fetch(`${API_BASE}/tests/history`, {
        headers: getHeaders()
      });
      if (!res.ok) throw new Error('Failed to fetch history');
      return res.json();
    },

    async getDetails(id: string): Promise<TestRecord> {
      const user = api.auth.getProfile();
      if (!user) throw new Error('Not authenticated');

      if (useMock) {
        const historyKey = `mock_history_${user.id}`;
        const history: TestRecord[] = JSON.parse(localStorage.getItem(historyKey) || '[]');
        const found = history.find(r => r._id === id);
        if (!found) throw new Error('Test record not found');
        return found;
      }

      const res = await fetch(`${API_BASE}/tests/${id}`, {
        headers: getHeaders()
      });
      if (!res.ok) throw new Error('Failed to fetch details');
      return res.json();
    }
  },

  // Analytics APIs
  analytics: {
    async getAnalytics(): Promise<AnalyticsData> {
      const user = api.auth.getProfile();
      if (!user) throw new Error('Not authenticated');

      if (useMock) {
        const historyKey = `mock_history_${user.id}`;
        const records: TestRecord[] = JSON.parse(localStorage.getItem(historyKey) || '[]');
        return computeAnalytics(records, user);
      }

      const res = await fetch(`${API_BASE}/analytics`, {
        headers: getHeaders()
      });
      if (!res.ok) throw new Error('Failed to fetch analytics');
      return res.json();
    }
  },

  // Resources APIs
  resources: {
    async getResources(subject?: string, type?: 'note' | 'pyq'): Promise<Resource[]> {
      if (useMock) {
        let res = JSON.parse(localStorage.getItem('mock_resources') || '[]');
        if (subject) res = res.filter((r: Resource) => r.subject === subject);
        if (type) res = res.filter((r: Resource) => r.type === type);
        return res;
      }

      const params = new URLSearchParams();
      if (subject) params.append('subject', subject);
      if (type) params.append('type', type);

      const res = await fetch(`${API_BASE}/resources?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch resources');
      return res.json();
    },

    async getResourceById(id: string): Promise<Resource> {
      if (useMock) {
        const res: Resource[] = JSON.parse(localStorage.getItem('mock_resources') || '[]');
        const found = res.find(r => r._id === id);
        if (!found) throw new Error('Resource not found');
        return found;
      }

      const res = await fetch(`${API_BASE}/resources/${id}`);
      if (!res.ok) throw new Error('Failed to fetch resource');
      return res.json();
    }
  }
};
