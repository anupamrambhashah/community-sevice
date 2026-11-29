import { Link, useParams } from 'react-router-dom'
import { useStudents } from '../context/StudentContext'
import { createStudentReportCsv, getStudentReportFilename } from '../utils/studentReport'
import { getValidMarks } from '../utils/studentAnalytics'

function StudentReport() {
  const { studentId } = useParams()
  const { students, loading, error, refreshStudents } = useStudents()
  const student = students.find((record) => String(record._id ?? record.id) === studentId)
  const generatedAt = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date())

  const exportCsv = () => {
    const csv = createStudentReportCsv(student)
    const file = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = getStudentReportFilename(student.name)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  if (loading && !student) {
    return (
      <section className="page">
        <div className="loading-panel" role="status"><span className="loading-spinner" />Loading student report…</div>
      </section>
    )
  }

  if (error && !student) {
    return (
      <section className="page">
        <p className="notice notice-error" role="alert">{error}</p>
        <button className="secondary-btn" type="button" onClick={() => void refreshStudents()}>Retry</button>
      </section>
    )
  }

  if (!student) {
    return (
      <section className="page">
        <div className="empty-state page-empty">
          <span className="empty-icon">◎</span>
          <h1>Student not found</h1>
          <p>This report is only available for a student record in the current roster.</p>
          <Link className="primary-btn button-link" to="/students">Return to students</Link>
        </div>
      </section>
    )
  }

  const display = (value) => value === null || value === undefined || value === ''
    ? 'Not recorded'
    : value
  const formatMarks = (value, fallback) => {
    const marks = getValidMarks(value)
    return marks === null ? fallback : `${marks}%`
  }

  return (
    <section className="page report-page">
      <div className="report-toolbar">
        <Link className="back-link" to={`/students/${studentId}`}><span aria-hidden="true">←</span> Back to profile</Link>
        <div className="report-actions">
          <button className="secondary-btn" type="button" onClick={exportCsv}>Export CSV</button>
          <button className="primary-btn" type="button" onClick={() => window.print()}>Print report</button>
        </div>
      </div>

      <article className="student-report">
        <header className="student-report-header">
          <div>
            <p className="eyebrow">LEARNHUB · STUDENT SUCCESS</p>
            <h1>Student progress report</h1>
            <p>Generated {generatedAt}</p>
          </div>
          <span className={`report-status ${student.status === 'Present' ? 'report-status-present' : student.status === 'Absent' ? 'report-status-absent' : 'report-status-unknown'}`}>{display(student.status)}</span>
        </header>

        <section className="report-student-heading">
          <span className="profile-student-avatar">{student.name?.trim()?.[0]?.toUpperCase() || 'S'}</span>
          <div>
            <p className="eyebrow">STUDENT</p>
            <h2>{display(student.name)}</h2>
            <p>{display(student.className)}</p>
          </div>
        </section>

        <section className="report-data-grid" aria-label="Student report data">
          <div><span>Age</span><strong>{display(student.age)}{student.age !== null && student.age !== undefined ? ' years' : ''}</strong></div>
          <div><span>Class</span><strong>{display(student.className)}</strong></div>
          <div><span>Marks</span><strong>{formatMarks(student.marks, 'Not recorded')}</strong></div>
          <div><span>Academic target</span><strong>{formatMarks(student.goalMarks, 'Not set')}</strong></div>
          <div><span>Recorded attendance status</span><strong>{display(student.status)}</strong></div>
        </section>

        <p className="report-disclaimer">
          Attendance reflects the current status recorded on this student profile. The system does not store attendance history.
        </p>
        <footer className="report-footer">LearnHub Student Success Portal · Individual student record</footer>
      </article>
    </section>
  )
}

export default StudentReport
