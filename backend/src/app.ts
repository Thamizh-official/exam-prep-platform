import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import testRoutes from './routes/testRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import resourceRoutes from './routes/resourceRoutes';
import Question from './models/Question';
import Resource from './models/Resource';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/exam_prep_platform';

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/resources', resourceRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Exam Prep Platform API is running' });
});

// Seed Data helper
const seedDatabase = async () => {
  try {
    const questionCount = await Question.countDocuments();
    if (questionCount === 0) {
      console.log('Seeding questions database...');
      const dummyQuestions = [
        {
          text: 'If a work can be completed by 10 men in 12 days, in how many days can 15 men complete the same work?',
          options: ['6 days', '8 days', '10 days', '12 days'],
          correctAnswer: 1, // '8 days'
          subject: 'Quantitative Aptitude',
          topic: 'Time and Work',
          difficulty: 'Easy',
          explanation: 'Using the formula M1 * D1 = M2 * D2: 10 * 12 = 15 * D2 => 120 = 15 * D2 => D2 = 120 / 15 = 8 days.'
        },
        {
          text: 'What is the next number in the series: 3, 5, 9, 17, 33, ...?',
          options: ['48', '50', '65', '68'],
          correctAnswer: 2, // '65'
          subject: 'Logical Reasoning',
          topic: 'Number Series',
          difficulty: 'Easy',
          explanation: 'The pattern is: the difference between consecutive terms doubles. 5-3=2, 9-5=4, 17-9=8, 33-17=16. The next difference should be 16 * 2 = 32. So the next number is 33 + 32 = 65.'
        },
        {
          text: 'Choose the word that is most nearly opposite in meaning to: OBSTINATE',
          options: ['Stubborn', 'Flexible', 'Rigid', 'Dogmatic'],
          correctAnswer: 1, // 'Flexible'
          subject: 'Verbal Ability',
          topic: 'Antonyms',
          difficulty: 'Medium',
          explanation: 'Obstinate means stubbornly refusing to change one\'s opinion or chosen course of action. Flexible is the opposite, meaning ready and able to adapt to different circumstances.'
        },
        {
          text: 'What is the time complexity of searching an element in a balanced Binary Search Tree (BST) in the worst case?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correctAnswer: 1, // 'O(log n)'
          subject: 'Technical',
          topic: 'Data Structures',
          difficulty: 'Medium',
          explanation: 'In a balanced Binary Search Tree, the height of the tree is log n. Searching eliminates half the search space at each level, leading to a worst-case time complexity of O(log n).'
        },
        {
          text: 'A sum of money doubles itself in 8 years at simple interest. What is the annual rate of simple interest?',
          options: ['10%', '12.5%', '15%', '20%'],
          correctAnswer: 1, // '12.5%'
          subject: 'Quantitative Aptitude',
          topic: 'Simple Interest',
          difficulty: 'Medium',
          explanation: 'Let Principal be P. Amount becomes 2P in 8 years. Simple Interest (SI) = Amount - Principal = 2P - P = P. Using SI = P * R * T / 100: P = P * R * 8 / 100 => 1 = R * 8 / 100 => R = 100 / 8 = 12.5%.'
        },
        {
          text: 'Point A is 5m West of B. C is 5m North of B. D is 5m East of C. In which direction is D with respect to B?',
          options: ['North-East', 'North-West', 'South-East', 'South-West'],
          correctAnswer: 0, // 'North-East'
          subject: 'Logical Reasoning',
          topic: 'Directions',
          difficulty: 'Medium',
          explanation: 'B is the origin (0,0). C is 5m North of B => C is at (0, 5). D is 5m East of C => D is at (5, 5). Therefore, D is North and East of B, which means North-East.'
        },
        {
          text: 'Find the correctly spelt word from the options below:',
          options: ['Accomodate', 'Acommodate', 'Accommodate', 'Acomodate'],
          correctAnswer: 2, // 'Accommodate'
          subject: 'Verbal Ability',
          topic: 'Spelling Check',
          difficulty: 'Easy',
          explanation: 'The correct spelling is "Accommodate" with double \'c\' and double \'m\'.'
        },
        {
          text: 'Which of the following sorting algorithms is NOT stable in its standard implementation?',
          options: ['Merge Sort', 'Insertion Sort', 'Bubble Sort', 'Quick Sort'],
          correctAnswer: 3, // 'Quick Sort'
          subject: 'Technical',
          topic: 'Sorting Algorithms',
          difficulty: 'Hard',
          explanation: 'Quick Sort is inherently unstable as elements can be swapped across the pivot without maintaining their original relative order. Merge Sort, Insertion Sort, and Bubble Sort maintain stability.'
        }
      ];
      await Question.insertMany(dummyQuestions);
      console.log('Successfully seeded questions.');
    }

    const resourceCount = await Resource.countDocuments();
    if (resourceCount === 0) {
      console.log('Seeding resources database...');
      const dummyResources = [
        {
          title: 'Quick Guide to Time and Work Problems',
          subject: 'Quantitative Aptitude',
          topic: 'Time and Work',
          type: 'note',
          content: '### Core Formulas\n\n1. **Work Done = Time Taken × Rate of Work**\n2. **If A does a job in x days**, A\'s 1-day work = \\(1/x\\).\n3. **If A and B work together**, their 1-day work = \\(1/x + 1/y = (x+y)/(xy)\\).\n4. **Man-Days Formula**: \\(M_1 \\times D_1 \\times H_1 / W_1 = M_2 \\times D_2 \\times H_2 / W_2\\).\n\n### Practical Example\n*Question*: A takes 10 days and B takes 15 days to finish a task. How long if they work together?\n*Solution*: Combined 1-day work = \\(1/10 + 1/15 = 5/30 = 1/6\\). Thus, they take **6 days** working together.'
        },
        {
          title: 'Common Logical Reasoning Patterns',
          subject: 'Logical Reasoning',
          topic: 'Number Series',
          type: 'note',
          content: '### Types of Series Patterns\n\n1. **Arithmetic Series**: Constant differences. e.g., 2, 5, 8, 11 (d=3)\n2. **Geometric Series**: Constant ratios. e.g., 3, 6, 12, 24 (r=2)\n3. **Square/Cube Series**: Sequences of square/cube values. e.g., 1, 4, 9, 16, 25\n4. **Fibonacci-style**: Current term is sum of prior terms. e.g., 1, 1, 2, 3, 5, 8\n5. **Prime Numbers**: Sequence of primes. e.g., 2, 3, 5, 7, 11, 13, 17'
        },
        {
          title: 'GATE CS 2024 General Aptitude Paper',
          subject: 'General Aptitude',
          topic: 'PYQ',
          type: 'pyq',
          year: 2024,
          content: 'Previous year question paper for GATE Computer Science 2024, General Aptitude Section. Includes 10 multiple-choice questions testing Verbal, Quantitative, and Spatial Aptitude.',
          fileUrl: 'https://example.com/gate_cs_2024_aptitude.pdf'
        },
        {
          title: 'UPSC CSAT 2023 Solved Paper',
          subject: 'General Aptitude',
          topic: 'PYQ',
          type: 'pyq',
          year: 2023,
          content: 'UPSC Civil Services Aptitude Test (CSAT) 2023 exam paper. Contains quantitative questions, logical sequencing, and reading comprehensions with step-by-step solutions.',
          fileUrl: 'https://example.com/upsc_csat_2023.pdf'
        }
      ];
      await Resource.insertMany(dummyResources);
      console.log('Successfully seeded resources.');
    }
  } catch (err) {
    console.error('Seeding database failed:', err);
  }
};

// Database Connection & Server Startup
mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB database');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Backend Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Database connection failed:', err);
  });
