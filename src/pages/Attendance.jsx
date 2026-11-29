import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudents } from '../context/StudentContext'

function Attendance() {
  const { students, loading, error, updateStudent } = useStudents()
  const [savingId, setSavingId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  const toggleAttendance = async (student) => {
    const studentId = student._id ?? student.id
    setSavingId(studentId)
    setActionError('')
    setNotice('')

    try {
      await updateStudent(studentId, {
        status: student.status === 'Present' ? 'Absent' : 'Present',
      })
      setNotice(`${student.name} marked ${student.status === 'Present' ? 'absent' : 'present'}.`)
    } catch (updateError) {
      setActionError(updateError.message)
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section className="page-panel">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CLASSROOM PULSE</p>
          <h1>Attendance</h1>
          <p>Review and update each student’s attendance.</p>
        </div>
      </div>

      {notice && <p className="notice notice-success" role="status">{notice}</p>}
      {actionError && <p className="error-message" role="alert">{actionError}</p>}
      {loading ? (
        <p className="muted" role="status">Loading attendance…</p>
      ) : error ? (
        <p className="error-message" role="alert">{error}</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="4">No student records available.</td>
                </tr>
              ) : (
                students.map((student) => {
                  const studentId = student._id ?? student.id
                  const isPresent = student.status === 'Present'

                  return (
                    <tr key={studentId}>
                      <td><Link className="student-name-link" to={`/students/${studentId}`}>{student.name}</Link></td>
                      <td>{student.className}</td>
                      <td>
                        <span
                          className={
                            isPresent ? 'status-present' : 'status-absent'
                          }
                        >
                          {student.status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="primary-btn"
                          onClick={() => void toggleAttendance(student)}
                          disabled={savingId === studentId}
                        >
                          {savingId === studentId
                            ? 'Saving…'
                            : `Mark ${isPresent ? 'Absent' : 'Present'}`}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Attendance
