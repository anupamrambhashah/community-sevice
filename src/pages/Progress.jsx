import { Link } from 'react-router-dom'
import { useStudents } from '../context/StudentContext'
import { getValidMarks } from '../utils/studentAnalytics'

function getMarksBand(marks) {
  if (marks === null) return 'Not recorded'
  if (marks >= 80) return '80–100% band'
  if (marks >= 60) return '60–<80% band'
  if (marks >= 40) return '40–<60% band'
  return '0–<40% band'
}

function Progress() {
  const { students, loading, error } = useStudents()
  const totalStudents = students.length
  const validMarks = students
    .map((student) => getValidMarks(student.marks))
    .filter((marks) => marks !== null)
  const averageMarks = validMarks.length
    ? Math.round(validMarks.reduce((total, marks) => total + marks, 0) / validMarks.length)
    : 0

  return (
    <section className="page-panel">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACADEMIC PERFORMANCE</p>
          <h1>Student Progress</h1>
          <p>Explore student results and class performance.</p>
        </div>
      </div>

      <div className="stats">
        <div className="stat-card purple">
          <span>👩‍🎓</span>
          <p>Total Students</p>
          <h2>{totalStudents}</h2>
        </div>
        <div className="stat-card green">
          <span>📊</span>
          <p>Average Marks</p>
          <h2>{validMarks.length ? `${averageMarks}%` : '—'}</h2>
        </div>
      </div>

      {loading ? (
        <p className="muted" role="status">Loading progress…</p>
      ) : error ? (
        <p className="error-message" role="alert">{error}</p>
      ) : (
        students.length === 0 ? (
          <div className="empty-state roster-empty">
            <span className="empty-icon">▥</span>
            <h2>No progress data yet</h2>
            <p>Add students and record their marks to see academic progress here.</p>
            <Link className="primary-btn button-link" to="/students">Manage students</Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Class</th>
                  <th>Marks</th>
                  <th>Marks band (rule-based)</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id ?? student.id}>
                    <td><Link className="student-name-link" to={`/students/${student._id ?? student.id}`}>{student.name}</Link></td>
                    <td>{student.className}</td>
                    <td>{getValidMarks(student.marks) === null ? '—' : `${getValidMarks(student.marks)}%`}</td>
                    <td>{getMarksBand(getValidMarks(student.marks))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </section>
  )
}

export default Progress
