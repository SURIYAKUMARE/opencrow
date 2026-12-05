const PROJECT_ROOT = 'https://rathinam.algotutor.io/program/project-description?id=';

const notes = [
  ["Strings", "Mastering strings in 5 days", "string/notes/Mastering strings in 5 days.pdf"],
  ["Strings", "String notes", "string/notes/String  Deails Notes Done.pdf"],
  ["Databases", "DBMS questions", "dbms/DBMS Questions .pdf"],
  ["Data science", "25 data science interview questions", "DataScience/pdf/25 Important Data Science Interview Questions.pdf"],
  ["Algorithms", "15 important algorithms", "dsAndAlgo/pdf/15 Important Algorithm.pdf"],
  ["Algorithms", "20 coding patterns for interviews", "dsAndAlgo/pdf/20 Coding Patterns to master Tech in Interviews.pdf"],
  ["Algorithms", "25 frequently asked DSA questions", "dsAndAlgo/pdf/25 Most Frequently Asked DSA Questions in MAANG.pdf"],
  ["Algorithms", "50 frequently asked DSA questions", "dsAndAlgo/pdf/50 Most Frequently Asked DSA Questions in MAANG.pdf"],
  ["Algorithms", "75 important LeetCode questions", "dsAndAlgo/pdf/75 Most Important LeetCode DSA Questions.pdf"],
  ["Algorithms", "Blind 75 LeetCode questions", "dsAndAlgo/pdf/Blind 75 LeetCode Questions.pdf"],
  ["Algorithms", "AlgoTutor’s 75-day coding challenge", "dsAndAlgo/pdf/AlgoTutor’s 75 Days Coding Challenge.pdf"],
  ["Algorithms", "75-day DSA coding challenge", "dsAndAlgo/pdf/Zero To Hero in DSA 75 Days Coding Challenge.pdf"],
  ["Algorithms", "AlgoTutor DSA sheet", "dsAndAlgo/pdf/AlgoTutor_s DSA Sheet.pdf"],
  ["Algorithms", "21-day DSA preparation plan", "dsAndAlgo/pdf/21-day plan to prepare for Data Structures and Algorithms (DSA).pdf"],
  ["Algorithms", "Dynamic programming in 10 days", "dsAndAlgo/pdf/Mastering Dynamic Programming (DP) in 10 days.pdf"],
  ["System design", "Important system design concepts", "systemDesign/pdf/System Design Importnat Concepts.pdf"],
  ["System design", "System design in 21 days", "systemDesign/pdf/Mastering system design in 21 days.pdf"],
  ["SQL", "25-day SQL challenge", "SQl/pdf/25 days SQL Challenge.pdf"],
  ["SQL", "25-day SQL roadmap", "SQl/pdf/25 days SQL RoadMap.pdf"],
  ["SQL", "SQL interview revision notes", "SQl/pdf/SQL Quick Revision Notes For InterView.pdf"],
  ["SQL", "50 SQL questions and answers", "SQl/pdf/SQL Top 50 Importnat Question _ Answer.pdf"],
  ["Java", "Java technical interview questions and answers", "java/pdf/Java Technical Interview Questions & Answer .pdf"],
  ["Graphs", "Mastering graphs in 10 days", "graph/notes/Mastering graphs in 10 days.pdf"],
  ["Python", "Python interview questions", "python/Python Important Interview Questions.pdf"],
  ["Power BI", "25 Power BI interview questions", "25 important interview question of power BI.pdf"],
  ["React", "Important React questions", "react/React Important Questions.pdf"],
  ["React", "50 React questions", "react/React 50 Important Questions.pdf"],
  ["Arrays", "Array notes", "arrayNotes/notes/Array Deails Notes_2.pdf"],
  ["Arrays", "Mastering arrays in 10 days", "arrayNotes/notes/Mastering arrays in 10 days.pdf"],
];

export const ALGOTUTOR_NOTES = notes.map(([subject, title, path]) => ({
  id: path,
  subject,
  title,
  pdf: subject === 'Power BI' ? null : '/resources/algotutor/' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.pdf',
}));

export const ALGOTUTOR_NOTES_PORTAL = 'https://rathinam.algotutor.io/program/notes';

const projects = [
  ["inventory-system", "Inventory System", "Design an application that tracks inventory levels, purchases, and sales.", "qwwBTvnuG1%2BhBksd7y85nw%3D%3D"],
  ["react-code-editor", "Online Code Editor Using React", "Build a browser editor where users can write and edit code.", "nf8V4M31NcG4BWW3Y9M3vA%3D%3D"],
  ["react-weather-forecast", "Weather Forecast App Using React", "Build a forecast tool that searches for a location and displays weather information.", "hVWAL3WYrPkCtJOEsjpIzw%3D%3D"],
  ["todo-list", "To-Do List Application", "Build an app for creating, organizing, and managing to-do items.", "%2BiRcoD10q1i7DqwtVjA%2Bfw%3D%3D"],
  ["expense-tracker", "Expense Tracker Application", "Build a tracker for recording and categorizing personal expenses.", "nL%2F8dGYDQJOaPa%2BI91vt7g%3D%3D"],
  ["ecommerce-listing", "E-Commerce Product Listing Website", "Create a storefront listing products, details, and prices.", "3aPZ34I31J04Rg8E6CsnoA%3D%3D"],
  ["portfolio", "Personal Portfolio Website", "Create a site that showcases skills, projects, and experience.", "Kaq0VB%2FZJQnIYiwLOQFIbg%3D%3D"],
  ["markdown-blog", "Blog Website with Markdown Support", "Build a blog that accepts and renders Markdown articles.", "9Jn4F%2Bkd7Q1EXp6dThRStg%3D%3D"],
  ["task-management", "Task Management Application", "Build an app for organizing and prioritizing daily tasks.", "xlVCnpsg2YXB4UAUmn0uqA%3D%3D"],
  ["online-quiz", "Online Quiz Application", "Build a quiz app that records and displays scores.", "op3hwFH17yX9AtLPpBMtiA%3D%3D"],
  ["recipe-finder", "Recipe Finder Application", "Build an application that helps users find recipes.", "fPaazmM%2Bg3A%2BEpAGGe5nmw%3D%3D"],
];

export const ALGOTUTOR_PROJECTS = projects.map(([id, title, description, projectId]) => ({
  id: 'algotutor-' + id,
  title,
  description: description + ' The full brief opens in the AlgoTutor student portal.',
  source: 'AlgoTutor',
  url: PROJECT_ROOT + projectId,
}));
