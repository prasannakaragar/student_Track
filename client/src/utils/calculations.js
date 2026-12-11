export const FIXED_SUBJECTS = [
  'Science',
  'Mathematics',
  'English',
  'Hindi',
  'Kannada',
  'Social Studies',
];

export const DEFAULT_MAX_MARKS = 100;

export const GRADING_SCALE = [
  { grade: 'A+', min: 90, max: 100, label: 'Excellent' },
  { grade: 'A', min: 80, max: 89.99, label: 'Very Good' },
  { grade: 'B+', min: 70, max: 79.99, label: 'Very Good / Good' },
  { grade: 'B', min: 60, max: 69.99, label: 'Good' },
  { grade: 'C', min: 50, max: 59.99, label: 'Average' },
  { grade: 'D', min: 40, max: 49.99, label: 'Average' },
  { grade: 'F', min: 0, max: 39.99, label: 'Needs Improvement' },
];

function roundTwo(value) {
  return Math.round(value * 100) / 100;
}

/**
 * Checks whether a single subject entry has valid numeric obtained and max marks.
 * Empty / null obtained marks are NOT treated as zero.
 */
export function hasValidMark(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const { obtained, max } = entry;
  if (obtained === null || obtained === undefined || obtained === '') return false;
  if (typeof obtained !== 'number' || !Number.isFinite(obtained)) return false;
  if (typeof max !== 'number' || !Number.isFinite(max) || max <= 0) return false;
  if (obtained < 0 || obtained > max) return false;
  return true;
}

/**
 * Calculates percentage for a single subject. Returns null for missing/invalid input or zero max.
 */
export function calculateSubjectPercentage(obtained, max) {
  if (obtained === null || obtained === undefined || obtained === '') return null;
  const obtNum = typeof obtained === 'number' ? obtained : Number(obtained);
  const maxNum = typeof max === 'number' ? max : Number(max);
  if (!Number.isFinite(obtNum) || !Number.isFinite(maxNum)) return null;
  if (maxNum <= 0 || obtNum < 0 || obtNum > maxNum) return null;
  return roundTwo((obtNum / maxNum) * 100);
}

/**
 * Counts how many of the six fixed subjects have valid entered marks.
 */
export function countCompletedSubjects(student) {
  if (!student?.marks) return 0;
  return FIXED_SUBJECTS.reduce(
    (count, subject) => (hasValidMark(student.marks[subject]) ? count + 1 : count),
    0
  );
}

/**
 * Returns true only when all six fixed subjects have valid marks.
 */
export function isStudentComplete(student) {
  return countCompletedSubjects(student) === FIXED_SUBJECTS.length;
}

/**
 * Sums valid obtained marks across entered subjects.
 */
export function calculateTotalObtainedMarks(student) {
  if (!student?.marks) return 0;
  return FIXED_SUBJECTS.reduce((sum, subject) => {
    const entry = student.marks[subject];
    return hasValidMark(entry) ? roundTwo(sum + entry.obtained) : sum;
  }, 0);
}

/**
 * Sums maximum marks across subjects that have valid entered obtained marks.
 * When complete, this sums all six subjects' maximum marks.
 */
export function calculateTotalMaximumMarks(student) {
  if (!student?.marks) return 0;
  return FIXED_SUBJECTS.reduce((sum, subject) => {
    const entry = student.marks[subject];
    return hasValidMark(entry) ? roundTwo(sum + entry.max) : sum;
  }, 0);
}

/**
 * Calculates official overall percentage only when all six subjects have valid marks.
 * Formula: (Total obtained marks / Total maximum marks) * 100.
 */
export function calculateOverallPercentage(student) {
  if (!isStudentComplete(student)) return null;
  const totalObtained = calculateTotalObtainedMarks(student);
  const totalMax = calculateTotalMaximumMarks(student);
  if (totalMax <= 0) return null;
  return roundTwo((totalObtained / totalMax) * 100);
}

/**
 * Maps a numeric percentage to the application's letter grade.
 */
export function calculateGrade(percentage) {
  if (percentage === null || percentage === undefined || !Number.isFinite(percentage)) {
    return null;
  }
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
}

/**
 * Maps a numeric percentage to the application's performance status label.
 */
export function calculatePerformanceStatus(percentage) {
  if (percentage === null || percentage === undefined || !Number.isFinite(percentage)) {
    return 'Incomplete';
  }
  if (percentage >= 90) return 'Excellent';
  if (percentage >= 75) return 'Very Good';
  if (percentage >= 60) return 'Good';
  if (percentage >= 40) return 'Average';
  return 'Needs Improvement';
}

/**
 * Calculates the average overall percentage across all students with complete marks.
 */
export function calculateClassAverage(students) {
  if (!Array.isArray(students) || students.length === 0) return null;
  const completePercentages = students
    .map((s) => calculateOverallPercentage(s))
    .filter((pct) => pct !== null);

  if (completePercentages.length === 0) return null;
  const total = completePercentages.reduce((acc, pct) => acc + pct, 0);
  return roundTwo(total / completePercentages.length);
}

/**
 * Calculates average, highest, and lowest marks/percentages per fixed subject.
 */
export function calculateSubjectAverages(students) {
  const list = Array.isArray(students) ? students : [];

  return FIXED_SUBJECTS.map((subject) => {
    const entries = list
      .map((s) => s?.marks?.[subject])
      .filter((entry) => hasValidMark(entry));

    if (entries.length === 0) {
      return {
        subject,
        shortName: subject === 'Social Studies' ? 'Social' : subject === 'Mathematics' ? 'Maths' : subject,
        averageMarks: 0,
        averagePercentage: 0,
        highestMarks: 0,
        lowestMarks: 0,
        highestPercentage: 0,
        lowestPercentage: 0,
        count: 0,
      };
    }

    const marksArr = entries.map((e) => e.obtained);
    const pctArr = entries.map((e) => calculateSubjectPercentage(e.obtained, e.max));

    const sumMarks = marksArr.reduce((acc, val) => acc + val, 0);
    const sumPct = pctArr.reduce((acc, val) => acc + val, 0);

    return {
      subject,
      shortName: subject === 'Social Studies' ? 'Social' : subject === 'Mathematics' ? 'Maths' : subject,
      averageMarks: roundTwo(sumMarks / entries.length),
      averagePercentage: roundTwo(sumPct / entries.length),
      highestMarks: Math.max(...marksArr),
      lowestMarks: Math.min(...marksArr),
      highestPercentage: Math.max(...pctArr),
      lowestPercentage: Math.min(...pctArr),
      count: entries.length,
    };
  });
}

/**
 * Ranks students with complete marks descending by overall percentage.
 * Equal percentages receive equal competition ranks (e.g., 1, 1, 3).
 */
export function calculateStudentRankings(students) {
  if (!Array.isArray(students) || students.length === 0) return [];

  const completeStudents = students
    .map((student) => {
      const overallPercentage = calculateOverallPercentage(student);
      if (overallPercentage === null) return null;
      return {
        ...student,
        overallPercentage,
        totalObtained: calculateTotalObtainedMarks(student),
        totalMax: calculateTotalMaximumMarks(student),
        grade: calculateGrade(overallPercentage),
        status: calculatePerformanceStatus(overallPercentage),
      };
    })
    .filter(Boolean);

  completeStudents.sort((a, b) => {
    if (b.overallPercentage !== a.overallPercentage) {
      return b.overallPercentage - a.overallPercentage;
    }
    if (b.totalObtained !== a.totalObtained) {
      return b.totalObtained - a.totalObtained;
    }
    return a.name.localeCompare(b.name);
  });

  let currentRank = 0;
  let lastPercentage = null;

  return completeStudents.map((student, index) => {
    if (lastPercentage === null || student.overallPercentage !== lastPercentage) {
      currentRank = index + 1;
      lastPercentage = student.overallPercentage;
    }
    return {
      ...student,
      rank: currentRank,
    };
  });
}

/**
 * Returns the rank of a specific student ID (internal id), or null if incomplete/not ranked.
 */
export function getStudentRank(students, internalId) {
  const rankings = calculateStudentRankings(students);
  const found = rankings.find((s) => s.id === internalId);
  return found ? found.rank : null;
}

/**
 * Computes count of complete-profile students per letter grade.
 */
export function calculateGradeDistribution(students) {
  const grades = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];
  const counts = Object.fromEntries(grades.map((g) => [g, 0]));
  const list = Array.isArray(students) ? students : [];

  let totalRanked = 0;
  list.forEach((student) => {
    const pct = calculateOverallPercentage(student);
    const grade = calculateGrade(pct);
    if (grade && Object.prototype.hasOwnProperty.call(counts, grade)) {
      counts[grade] += 1;
      totalRanked += 1;
    }
  });

  return grades.map((grade) => ({
    grade,
    count: counts[grade],
    percentage: totalRanked > 0 ? roundTwo((counts[grade] / totalRanked) * 100) : 0,
  }));
}

/**
 * Computes count of complete-profile students across percentage brackets.
 */
export function calculatePerformanceDistribution(students) {
  const buckets = [
    { label: '90–100%', min: 90, max: 100.01, count: 0 },
    { label: '80–89%', min: 80, max: 90, count: 0 },
    { label: '70–79%', min: 70, max: 80, count: 0 },
    { label: '60–69%', min: 60, max: 70, count: 0 },
    { label: '40–59%', min: 40, max: 60, count: 0 },
    { label: 'Below 40%', min: 0, max: 40, count: 0 },
  ];

  const list = Array.isArray(students) ? students : [];
  list.forEach((student) => {
    const pct = calculateOverallPercentage(student);
    if (pct === null) return;
    const match = buckets.find((b) => pct >= b.min && pct < b.max);
    if (match) {
      match.count += 1;
    }
  });

  return buckets.map(({ label, count }) => ({ bracket: label, count }));
}

function getEnteredSubjectStats(student) {
  if (!student?.marks) return [];
  return FIXED_SUBJECTS.map((subject) => {
    const entry = student.marks[subject];
    if (!hasValidMark(entry)) return null;
    const percentage = calculateSubjectPercentage(entry.obtained, entry.max);
    if (percentage === null) return null;
    return {
      subject,
      obtained: entry.obtained,
      max: entry.max,
      percentage,
    };
  }).filter(Boolean);
}

/**
 * Returns the highest-percentage entered subject for a student, or null if none entered.
 */
export function getStrongestSubject(student) {
  const stats = getEnteredSubjectStats(student);
  if (stats.length === 0) return null;
  return stats.reduce((best, curr) => (curr.percentage > best.percentage ? curr : best), stats[0]);
}

/**
 * Returns the lowest-percentage entered subject for a student, or null if none entered.
 */
export function getWeakestSubject(student) {
  const stats = getEnteredSubjectStats(student);
  if (stats.length === 0) return null;
  return stats.reduce((worst, curr) => (curr.percentage < worst.percentage ? curr : worst), stats[0]);
}

/**
 * Generates human-readable performance insights strictly from entered marks.
 */
export function getStudentInsights(student) {
  const stats = getEnteredSubjectStats(student);
  if (stats.length === 0) {
    return [
      {
        type: 'info',
        text: 'No subject marks have been entered yet. Edit this student profile to add marks and unlock performance insights.',
      },
    ];
  }

  const insights = [];
  const strongest = getStrongestSubject(student);
  const weakest = getWeakestSubject(student);

  if (strongest) {
    const tiedBest = stats.filter((s) => s.percentage === strongest.percentage).map((s) => s.subject);
    if (tiedBest.length > 1) {
      insights.push({
        type: 'positive',
        text: `Strongest subjects are ${tiedBest.join(' and ')} tied at ${strongest.percentage}%.`,
      });
    } else {
      insights.push({
        type: 'positive',
        text: `Strongest subject is ${strongest.subject} with ${strongest.percentage}% (${strongest.obtained}/${strongest.max}).`,
      });
    }
  }

  if (stats.length >= 2 && weakest && strongest) {
    if (weakest.percentage < 40) {
      insights.push({
        type: 'warning',
        text: `${weakest.subject} needs improvement with ${weakest.percentage}% (${weakest.obtained}/${weakest.max}).`,
      });
    } else if (weakest.percentage < strongest.percentage) {
      insights.push({
        type: 'neutral',
        text: `Lowest-scoring subject is ${weakest.subject} at ${weakest.percentage}% (${weakest.obtained}/${weakest.max}).`,
      });
    }
  }

  const above80 = stats.filter((s) => s.percentage > 80);
  if (above80.length > 0) {
    insights.push({
      type: 'positive',
      text: `Scoring above 80% in ${above80.length} ${above80.length === 1 ? 'subject' : 'subjects'}: ${above80
        .map((s) => `${s.subject} (${s.percentage}%)`)
        .join(', ')}.`,
    });
  }

  const below40 = stats.filter((s) => s.percentage < 40);
  if (below40.length > 1) {
    insights.push({
      type: 'warning',
      text: `Subjects requiring immediate improvement (below 40%): ${below40
        .map((s) => `${s.subject} (${s.percentage}%)`)
        .join(', ')}.`,
    });
  } else if (below40.length === 0) {
    const between40And60 = stats.filter((s) => s.percentage < 60);
    if (between40And60.length > 0) {
      insights.push({
        type: 'neutral',
        text: `Room to grow (below 60%): ${between40And60
          .map((s) => `${s.subject} (${s.percentage}%)`)
          .join(', ')}.`,
      });
    }
  }

  if (stats.length >= 2 && strongest && weakest) {
    const spread = roundTwo(strongest.percentage - weakest.percentage);
    insights.push({
      type: 'info',
      text: `Score spread between highest (${strongest.subject}) and lowest (${weakest.subject}) subject is ${spread} percentage points.`,
    });
  }

  if (stats.length < FIXED_SUBJECTS.length) {
    const remaining = FIXED_SUBJECTS.length - stats.length;
    insights.push({
      type: 'info',
      text: `Profile incomplete: ${remaining} ${remaining === 1 ? 'subject still needs' : 'subjects still need'} marks before an official overall percentage and rank can be calculated.`,
    });
  }

  return insights;
}
