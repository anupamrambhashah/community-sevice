import { Link, useParams } from 'react-router-dom'
import { useStudents } from '../context/StudentContext'
import { getValidMarks } from '../utils/studentAnalytics'

function StudentProfile() {
  const { studentId } = useParams()
  const { students, loading, error, refreshStudents } = useStudents()
  const student = students.find((record) => String(record._id ?? record.id) === studentId)
  const marks = student ? getValidMarks(student.marks) : null
  const goalMarks = student ? getValidMarks(student.goalMarks) : null

  return (
    <section className="page">
      <Link className="back-link" to="/students"><span aria-hidden="true">←</span> Back to students</Link>
      {loading && !student ? (
        <div className="loading-panel" role="status"><span className="loading-spinner" />Loading student profile…</div>
      ) : error && !student ? (
        <div className="profile-state">
          <div className="notice notice-error" role="alert">{error}</div>
          <button className="secondary-btn" type="button" onClick={() => void refreshStudents()}>Try again</button>
        </div>
      ) : !student ? (
        <div className="empty-state profile-state">
          <span className="empty-icon">◎</span>
          <h1>Student not found</h1>
          <p>This record may have been removed from the roster.</p>
          <Link className="primary-btn button-link" to="/students">Return to students</Link>
        </div>
      ) : (
        <>
          <div className="profile-action-links">
            <Link className="secondary-btn button-link" to={`/students/${studentId}/report`}>View report</Link>
            <Link className="secondary-btn button-link" to="/goals">Manage goals</Link>
          </div>
          <article className="profile-card">
            <div className="profile-card-heading">
              <span className="profile-student-avatar">{student.name?.trim()?.[0]?.toUpperCase() || 'S'}</span>
              <div className="profile-student-title">
                <p className="eyebrow">STUDENT PROFILE</p>
                <h1>{student.name}</h1>
                <p>{student.className}</p>
              </div>
              <span className={`status-badge ${student.status === 'Present' ? 'status-present' : 'status-absent'}`}>{student.status}</span>
            </div>
            <div className="profile-details">
              <div><span>Age</span><strong>{student.age} years</strong></div>
              <div><span>Class</span><strong>{student.className}</strong></div>
              <div><span>Marks</span><strong>{marks === null ? 'Not recorded' : `${marks}%`}</strong></div>
              <div><span>Attendance status</span><strong>{student.status}</strong></div>
              {student.goalMarks !== null && student.goalMarks !== undefined && (
                <div><span>Academic target</span><strong>{goalMarks === null ? 'Not recorded' : `${goalMarks}%`}</strong></div>
              )}
            </div>
            <div className="profile-card-footer">
              <p>Student information is shown from the current roster record.</p>
              <Link className="secondary-btn button-link" to="/students">Back to roster</Link>
            </div>
          </article>
        </>
      )}
    </section>
  )
}

export default StudentProfile
