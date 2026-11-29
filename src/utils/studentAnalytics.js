export function getValidMarks(value) {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) {
    return null
  }

  const marks = Number(value)
  return Number.isFinite(marks) && marks >= 0 && marks <= 100 ? marks : null
}

export function getStudentsBelowThreshold(students, threshold) {
  const numericThreshold = Number(threshold)
  if (!Number.isFinite(numericThreshold) || numericThreshold < 0 || numericThreshold > 100) {
    return []
  }

  return students
    .map((student) => ({ student, marks: getValidMarks(student.marks) }))
    .filter(({ marks }) => marks !== null && marks < numericThreshold)
}

export function getClassAnalytics(students) {
  const classStats = new Map()

  students.forEach((student) => {
    const className = typeof student.className === 'string' && student.className.trim()
      ? student.className.trim()
      : 'Unassigned'
    const stats = classStats.get(className) || {
      className,
      studentCount: 0,
      marksCount: 0,
      totalMarks: 0,
      highestMarks: null,
      lowestMarks: null,
    }

    stats.studentCount += 1
    const marks = getValidMarks(student.marks)
    if (marks !== null) {
      stats.marksCount += 1
      stats.totalMarks += marks
      stats.highestMarks = stats.highestMarks === null
        ? marks
        : Math.max(stats.highestMarks, marks)
      stats.lowestMarks = stats.lowestMarks === null
        ? marks
        : Math.min(stats.lowestMarks, marks)
    }
    classStats.set(className, stats)
  })

  return [...classStats.values()]
    .map(({ totalMarks, ...stats }) => ({
      ...stats,
      averageMarks: stats.marksCount
        ? Number((totalMarks / stats.marksCount).toFixed(1))
        : null,
    }))
    .sort((a, b) => a.className.localeCompare(b.className))
}

export function getGoalProgress(marksValue, goalValue) {
  const marks = getValidMarks(marksValue)
  const goalMarks = getValidMarks(goalValue)
  if (marks === null || goalMarks === null) return null

  return {
    achieved: marks >= goalMarks,
    pointsRemaining: Math.max(goalMarks - marks, 0),
    progressPercent: goalMarks === 0
      ? 100
      : Math.min(Math.round((marks / goalMarks) * 100), 100),
  }
}
