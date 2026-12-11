import { generateId } from './storage.js';

/**
 * 20 sample student records:
 * - 8 Toppers (84% - 95.33%)
 * - 8 Middle performers (53.5% - 75.67%)
 * - 2 Just Pass students (41% - 42.5%)
 * - 2 Fail students (27% - 35%)
 */
function buildStudent(index, { studentId, name, className, section, remarks, scores }) {
  const now = Date.now();
  const [science, math, english, hindi, kannada, social] = scores;
  return {
    id: generateId(),
    studentId,
    name,
    className,
    section,
    academicYear: '2026-2027',
    remarks,
    isDemo: true,
    createdAt: new Date(now - (20 - index) * 3600 * 1000).toISOString(),
    updatedAt: new Date(now - (20 - index) * 3600 * 1000).toISOString(),
    marks: {
      Science: { obtained: science, max: 100 },
      Mathematics: { obtained: math, max: 100 },
      English: { obtained: english, max: 100 },
      Hindi: { obtained: hindi, max: 100 },
      Kannada: { obtained: kannada, max: 100 },
      'Social Studies': { obtained: social, max: 100 },
    },
  };
}

export function createDemoStudents() {
  const roster = [
    // 8 Toppers
    {
      studentId: 'STU-201',
      name: 'Ananya Rao',
      className: '10',
      section: 'A',
      remarks: 'Top ranker with exceptional consistency across all six subjects.',
      scores: [96, 98, 94, 92, 95, 97],
    },
    {
      studentId: 'STU-202',
      name: 'Aarav Sharma',
      className: '10',
      section: 'A',
      remarks: 'Outstanding analytical ability in Mathematics and Science.',
      scores: [94, 97, 91, 90, 93, 95],
    },
    {
      studentId: 'STU-203',
      name: 'Diya Deshmukh',
      className: '10',
      section: 'A',
      remarks: 'Strong command over languages and social sciences.',
      scores: [92, 91, 95, 89, 90, 93],
    },
    {
      studentId: 'STU-204',
      name: 'Rohan Kulkarni',
      className: '10',
      section: 'B',
      remarks: 'Top performer in Class 10-B with strong STEM scores.',
      scores: [90, 94, 88, 87, 89, 92],
    },
    {
      studentId: 'STU-205',
      name: 'Ishita Verma',
      className: '10',
      section: 'A',
      remarks: 'Very good academic discipline and neat presentation.',
      scores: [89, 92, 90, 86, 88, 89],
    },
    {
      studentId: 'STU-206',
      name: 'Siddharth Nair',
      className: '10',
      section: 'B',
      remarks: 'Consistent high scorer with steady progress each term.',
      scores: [88, 90, 86, 84, 85, 89],
    },
    {
      studentId: 'STU-207',
      name: 'Kavya Reddy',
      className: '10',
      section: 'C',
      remarks: 'Leading student in Class 10-C with balanced marks.',
      scores: [86, 85, 89, 84, 87, 85],
    },
    {
      studentId: 'STU-208',
      name: 'Vivaan Joshi',
      className: '10',
      section: 'B',
      remarks: 'Strong Mathematics performance and active class participation.',
      scores: [84, 88, 82, 83, 85, 84],
    },

    // 8 Middle Students
    {
      studentId: 'STU-209',
      name: 'Meera Krishnan',
      className: '10',
      section: 'B',
      remarks: 'Very good progress; close to entering the top 8 tier.',
      scores: [74, 72, 79, 76, 75, 78],
    },
    {
      studentId: 'STU-210',
      name: 'Aditya Menon',
      className: '10',
      section: 'C',
      remarks: 'Good overall performance with solid Mathematics scores.',
      scores: [73, 76, 70, 68, 72, 75],
    },
    {
      studentId: 'STU-211',
      name: 'Sneha Iyer',
      className: '10',
      section: 'A',
      remarks: 'Good fluency in English and steady improvement in Science.',
      scores: [68, 66, 74, 71, 69, 72],
    },
    {
      studentId: 'STU-212',
      name: 'Karthik Gowda',
      className: '10',
      section: 'C',
      remarks: 'Good grasp of Kannada; can improve problem-solving speed in Maths.',
      scores: [66, 64, 68, 65, 72, 67],
    },
    {
      studentId: 'STU-213',
      name: 'Pooja Hegde',
      className: '10',
      section: 'B',
      remarks: 'Steady mid-range performer across all subjects.',
      scores: [62, 60, 66, 64, 65, 63],
    },
    {
      studentId: 'STU-214',
      name: 'Nikhil Bhat',
      className: '10',
      section: 'C',
      remarks: 'Average performance; regular revision will boost grades.',
      scores: [58, 62, 59, 60, 57, 61],
    },
    {
      studentId: 'STU-215',
      name: 'Tanvi Kapoor',
      className: '10',
      section: 'A',
      remarks: 'Consistent attendance; needs extra practice in Science and Maths.',
      scores: [55, 54, 60, 58, 56, 59],
    },
    {
      studentId: 'STU-216',
      name: 'Arjun Malhotra',
      className: '10',
      section: 'C',
      remarks: 'Moderate scores across subjects; capable of higher results.',
      scores: [52, 56, 54, 51, 53, 55],
    },

    // 2 Just Pass Students
    {
      studentId: 'STU-217',
      name: 'Riya Choudhary',
      className: '10',
      section: 'B',
      remarks: 'Barely passed; requires targeted mentoring before finals.',
      scores: [42, 40, 45, 43, 41, 44],
    },
    {
      studentId: 'STU-218',
      name: 'Manish Tiwari',
      className: '10',
      section: 'C',
      remarks: 'Borderline pass across all subjects; needs structured study plan.',
      scores: [40, 41, 42, 40, 41, 42],
    },

    // 2 Fail Students
    {
      studentId: 'STU-219',
      name: 'Vikram Patel',
      className: '10',
      section: 'B',
      remarks: 'Needs immediate remedial classes, especially in Mathematics and Science.',
      scores: [34, 29, 39, 36, 35, 37],
    },
    {
      studentId: 'STU-220',
      name: 'Sahil Sheikh',
      className: '10',
      section: 'C',
      remarks: 'Requires intensive academic support across all six subjects.',
      scores: [26, 22, 31, 28, 25, 30],
    },
  ];

  return roster.map((student, idx) => buildStudent(idx, student));
}
