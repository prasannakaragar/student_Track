export const APP_INFO = {
  name: 'Student Track',
  fullTitle: 'Student Progress Tracker & Marks Analytics Dashboard',
  version: '1.0.0',
  storageMode: 'browser-localStorage',
  defaultMaxMarks: 100,
  subjects: [
    'Science',
    'Mathematics',
    'English',
    'Hindi',
    'Kannada',
    'Social Studies',
  ],
  gradingScale: [
    { min: 90, max: 100, grade: 'A+', label: 'Excellent' },
    { min: 80, max: 89.99, grade: 'A', label: 'Very Good' },
    { min: 70, max: 79.99, grade: 'B+', label: 'Very Good / Good' },
    { min: 60, max: 69.99, grade: 'B', label: 'Good' },
    { min: 50, max: 59.99, grade: 'C', label: 'Average' },
    { min: 40, max: 49.99, grade: 'D', label: 'Average' },
    { min: 0, max: 39.99, grade: 'F', label: 'Needs Improvement' },
  ],
};
