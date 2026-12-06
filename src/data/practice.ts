import codingCatalog from './coding-exercises.json';

export const CODING_EXERCISES = codingCatalog.exercises;
export const CODING_SAMPLE_COUNT = codingCatalog.sampleCount;
export type PracticeRunIntent = 'sample' | 'full';

export const SQL_SCHEMA = `
  CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT);
  INSERT INTO courses VALUES (1, 'Python'), (2, 'Statistics'), (3, 'Web development');
  CREATE TABLE attempts (id INTEGER PRIMARY KEY, course_id INTEGER, score INTEGER);
  INSERT INTO attempts VALUES (1, 1, 72), (2, 2, 91), (3, 1, 84), (4, 2, 77), (5, 1, 60);
`;

export const SQL_EXERCISES = [
  {
    id: 'filter', title: 'Filter and sort attempts', topic: 'Filtering',
    prompt: 'Return id and score for attempts with a score of at least 80, highest score first.',
    starter: 'SELECT id, score\nFROM attempts\n',
    answer: 'SELECT id, score FROM attempts WHERE score >= 80 ORDER BY score DESC',
  },
  {
    id: 'group', title: 'Count attempts per course', topic: 'Aggregation',
    prompt: 'Return each course title and its number of attempts, sorted by course ID. Include courses with zero attempts.',
    starter: 'SELECT courses.title, COUNT(attempts.id) AS total\nFROM courses\n',
    answer: 'SELECT courses.title, COUNT(attempts.id) FROM courses LEFT JOIN attempts ON courses.id = attempts.course_id GROUP BY courses.id ORDER BY courses.id',
  },
  {
    id: 'join', title: 'Join courses and attempts', topic: 'Joins',
    prompt: 'Return the course title and score for each attempt, ordered by attempt ID.',
    starter: 'SELECT courses.title, attempts.score\nFROM attempts\n',
    answer: 'SELECT courses.title, attempts.score FROM attempts JOIN courses ON courses.id = attempts.course_id ORDER BY attempts.id',
  },
];

export const COMPANY_SQL_EXERCISES = [
  {
    id: 'microsoft-course-best', title: 'Find each course’s highest score', topic: 'Aggregation',
    prompt: 'Return each course title and its highest score, ordered by course ID. Include courses with no attempts, using NULL for their score.',
    starter: 'SELECT courses.title, MAX(attempts.score) AS best_score\nFROM courses\n',
    answer: 'SELECT courses.title, MAX(attempts.score) AS best_score FROM courses LEFT JOIN attempts ON attempts.course_id = courses.id GROUP BY courses.id ORDER BY courses.id',
    example: 'Python | 84\nStatistics | 91\nWeb development | NULL',
    explanation: 'A left join retains courses with no attempts. Group by course ID and use MAX to select the highest score in each group.',
  },
  {
    id: 'amazon-repeat-attempts', title: 'Find courses with repeat attempts', topic: 'Aggregation',
    prompt: 'Return each course title and its number of attempts only when the course has at least two attempts. Order the rows by course ID.',
    starter: 'SELECT courses.title, COUNT(attempts.id) AS total\nFROM courses\n',
    answer: 'SELECT courses.title, COUNT(attempts.id) AS total FROM courses JOIN attempts ON attempts.course_id = courses.id GROUP BY courses.id HAVING COUNT(attempts.id) >= 2 ORDER BY courses.id',
    example: 'Python | 3\nStatistics | 2',
    explanation: 'Join attempts to courses, then group by course ID. HAVING filters the aggregated counts after grouping.',
  },
  {
    id: 'tcs-score-range', title: 'Find attempts in a score range', topic: 'Filtering',
    prompt: 'Return attempt IDs and scores from 70 through 85, inclusive. List the rows by score ascending, then by attempt ID ascending.',
    starter: 'SELECT id, score\nFROM attempts\n',
    answer: 'SELECT id, score FROM attempts WHERE score BETWEEN 70 AND 85 ORDER BY score, id',
    example: '1 | 72\n4 | 77\n3 | 84',
    explanation: 'BETWEEN includes both endpoints. The second ORDER BY column sets a stable order when scores match.',
  },
];

export const STUDY_NOTES = [
  { title: 'Choosing a data structure', subject: 'Programming', points: ['Use a set for fast membership checks when duplicates do not matter.', 'Use a map to count frequencies or associate a value with each key.', 'Use an array when order and indexed access are central to the problem.'] },
  { title: 'SQL joins and grouping', subject: 'Databases', points: ['An inner join returns matching pairs. A left join keeps each row on the left, even without a match.', 'COUNT(column) skips NULL values. COUNT(*) counts rows.', 'WHERE filters rows before grouping. HAVING filters groups after aggregation.'] },
  { title: 'Explain a model evaluation', subject: 'Machine learning', points: ['Keep evaluation examples separate from training data.', 'Choose metrics based on the cost of each kind of error.', 'Compare a complicated model with a simple baseline and inspect representative errors.'] },
  { title: 'Show your impact in interviews', subject: 'Careers', points: ['Start with the problem and the constraints you faced.', 'Describe the choices you made and how you verified them.', 'Close with a measured result or describe what you would measure next.'] },
];
