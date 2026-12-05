type CodingExercise = {
  id: string;
  title: string;
  topic: string;
  prompt: string;
  parameters: string;
  tests: { args: (number | string | number[])[]; expected: number | string }[];
};

export const CODING_EXERCISES: CodingExercise[] = [
  {
    id: 'count-passes', title: 'Count passing scores', topic: 'Arrays', parameters: 'scores, threshold',
    prompt: 'Return the number of scores greater than or equal to the threshold. An empty list returns zero.',
    tests: [{ args: [[62, 88, 75], 75], expected: 2 }, { args: [[], 50], expected: 0 }, { args: [[3, 3, 2, 4], 3], expected: 3 }],
  },
  {
    id: 'first-unique', title: 'First unique character', topic: 'Strings', parameters: 'text',
    prompt: 'Return the first character that occurs exactly once in a lowercase ASCII string. Return an empty string if there is none.',
    tests: [{ args: ['swiss'], expected: 'w' }, { args: ['aabb'], expected: '' }, { args: [''], expected: '' }, { args: ['aabcbd'], expected: 'c' }],
  },
  {
    id: 'max-gain', title: 'Largest improvement', topic: 'Arrays', parameters: 'scores',
    prompt: 'Return the largest nonnegative increase between an earlier score and a later score. Return zero for fewer than two scores.',
    tests: [{ args: [[7, 2, 8, 4, 10]], expected: 8 }, { args: [[9, 7, 3]], expected: 0 }, { args: [[4]], expected: 0 }, { args: [[-5, -2, 0]], expected: 5 }],
  },
  {
    id: 'first-repeat', title: 'Find the first repeated value', topic: 'Sets', parameters: 'values',
    prompt: 'Scan the list left to right. Return the first integer that you see twice, or the string "none" if all values are distinct.',
    tests: [{ args: [[7, 3, 3, 7]], expected: 3 }, { args: [[4, 3, 7]], expected: 'none' }, { args: [[0, -1, 0]], expected: 0 }],
  },
  {
    id: 'balanced-parens', title: 'Check balanced parentheses', topic: 'Stacks', parameters: 'text',
    prompt: 'Return "balanced" when every opening parenthesis has a matching closing parenthesis in order. Otherwise return "unbalanced". Ignore other characters.',
    tests: [{ args: ['(a(b)c)'], expected: 'balanced' }, { args: [')('], expected: 'unbalanced' }, { args: ['(x'], expected: 'unbalanced' }, { args: ['abc'], expected: 'balanced' }],
  },
];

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

export const STUDY_NOTES = [
  { title: 'Choosing a data structure', subject: 'Programming', points: ['Use a set for fast membership checks when duplicates do not matter.', 'Use a map to count frequencies or associate a value with each key.', 'Use an array when order and indexed access are central to the problem.'] },
  { title: 'SQL joins and grouping', subject: 'Databases', points: ['An inner join returns matching pairs. A left join keeps each row on the left, even without a match.', 'COUNT(column) skips NULL values. COUNT(*) counts rows.', 'WHERE filters rows before grouping. HAVING filters groups after aggregation.'] },
  { title: 'Explain a model evaluation', subject: 'Machine learning', points: ['Keep evaluation examples separate from training data.', 'Choose metrics based on the cost of each kind of error.', 'Compare a complicated model with a simple baseline and inspect representative errors.'] },
  { title: 'Show your impact in interviews', subject: 'Careers', points: ['Start with the problem and the constraints you faced.', 'Describe the choices you made and how you verified them.', 'Close with a measured result or describe what you would measure next.'] },
];
