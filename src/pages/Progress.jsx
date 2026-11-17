import { useStudents } from '../context/StudentContext'

function getPerformance(marks) {
  if (marks >= 80) return 'Excellent'
  if (marks >= 60) return 'Good'
  if (marks >= 40) return 'Average'
  return 'Needs Improvement'
}

function Progress() {
  const { students, loading, error } = useStudents()
  const totalStudents = students.length
  const averageMarks = totalStudents
    ? Math.round(
        students.reduce(
          (total, student) => total + (Number(student.marks) || 0),
          0
        ) / totalStudents
      )
    : 0

  return (
    <section className="page-panel">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Academic performance</p>
          <h1>Student Progress</h1>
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
          <h2>{averageMarks}%</h2>
        </div>
      </div>

      {loading ? (
        <p className="muted" role="status">Loading progress…</p>
      ) : error ? (
        <p className="error-message" role="alert">{error}</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Class</th>
                <th>Marks</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="4">No student records available.</td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student._id ?? student.id}>
                    <td>{student.name}</td>
                    <td>{student.className}</td>
                    <td>{student.marks}%</td>
                    <td>{getPerformance(Number(student.marks) || 0)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Progress
