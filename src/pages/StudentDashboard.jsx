import { Link } from 'react-router-dom'
import { useStudents } from '../context/StudentContext'

function StudentDashboard() {
  const { students, loading, error } = useStudents()
  const averageMarks = students.length
    ? Math.round(
        students.reduce(
          (total, student) => total + (Number(student.marks) || 0),
          0
        ) / students.length
      )
    : 0

  return (
    <main className="standalone-page">
      <section className="student-dashboard">
        <div className="page-heading">
          <div>
            <p className="eyebrow">LearnHub</p>
            <h1>Student Progress</h1>
            <p className="muted">
              This view is not linked to an authenticated student account.
            </p>
          </div>
          <Link className="secondary-btn button-link" to="/login">
            Back
          </Link>
        </div>

        {loading ? (
          <p className="muted" role="status">Loading student progress…</p>
        ) : error ? (
          <p className="error-message" role="alert">{error}</p>
        ) : students.length === 0 ? (
          <p className="muted">No student progress is available yet.</p>
        ) : (
          <>
            <div className="stats">
              <div className="stat-card purple">
                <p>Total Students</p>
                <h2>{students.length}</h2>
              </div>
              <div className="stat-card green">
                <p>Average Marks</p>
                <h2>{averageMarks}%</h2>
              </div>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Class</th>
                    <th>Marks</th>
                    <th>Attendance</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id ?? student.id}>
                      <td>{student.name}</td>
                      <td>{student.className}</td>
                      <td>{student.marks}%</td>
                      <td>{student.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default StudentDashboard
