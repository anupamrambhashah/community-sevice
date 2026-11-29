function csvCell(value) {
  const text = String(value ?? '')
  const safeText = /^[\t\r\n ]*[=+\-@]/.test(text) ? `'${text}` : text
  return `"${safeText.replace(/"/g, '""')}"`
}

export function createStudentReportCsv(student) {
  const fields = [
    ['Student name', student.name],
    ['Age', student.age],
    ['Class', student.className],
    ['Marks (%)', student.marks],
    ['Attendance status', student.status],
    ['Academic target (%)', student.goalMarks ?? 'Not set'],
  ]

  return `\uFEFF${fields.map((field) => field.map(csvCell).join(',')).join('\r\n')}\r\n`
}

export function getStudentReportFilename(name) {
  const slug = String(name || 'student')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  return `student-report-${slug || 'student'}.csv`
}
