import { useState } from 'react'
import { useStudents } from '../context/StudentContext'

const emptyStudent = {
  name: '',
  age: '',
  className: '',
  marks: '',
  status: 'Present',
}

function Students() {
  const {
    students,
    loading,
    error,
    refreshStudents,
    addStudent,
    updateStudent,
    deleteStudent,
  } = useStudents()
  const [form, setForm] = useState(emptyStudent)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const resetForm = () => {
    setForm(emptyStudent)
    setEditingId(null)
    setActionError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setActionError('')

    const studentData = {
      ...form,
      age: Number(form.age),
      marks: Number(form.marks),
    }

    try {
      if (editingId !== null) {
        await updateStudent(editingId, studentData)
      } else {
        await addStudent(studentData)
      }
      resetForm()
    } catch (submitError) {
      setActionError(submitError.message)
    } finally {
      setSaving(false)
    }
  }

  const startEditing = (student) => {
    setEditingId(student._id ?? student.id)
    setForm({
      name: student.name,
      age: String(student.age),
      className: student.className,
      marks: String(student.marks),
      status: student.status,
    })
    setActionError('')
  }

  const handleDelete = async (studentId) => {
    if (!window.confirm('Delete this student record?')) return

    setActionError('')
    try {
      await deleteStudent(studentId)
    } catch (deleteError) {
      setActionError(deleteError.message)
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Student Records</h1>
          <p>Manage student details, marks, and attendance.</p>
        </div>
      </div>

      <form className="student-form" onSubmit={handleSubmit}>
        <h2>{editingId !== null ? 'Edit Student' : 'Add Student'}</h2>
        <label htmlFor="student-name">Name</label>
        <input
          id="student-name"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          maxLength="100"
        />

        <label htmlFor="student-age">Age</label>
        <input
          id="student-age"
          name="age"
          type="number"
          min="1"
          value={form.age}
          onChange={handleChange}
          required
        />

        <label htmlFor="student-class">Class</label>
        <input
          id="student-class"
          name="className"
          value={form.className}
          onChange={handleChange}
          required
          maxLength="100"
        />

        <label htmlFor="student-marks">Marks (%)</label>
        <input
          id="student-marks"
          name="marks"
          type="number"
          min="0"
          max="100"
          value={form.marks}
          onChange={handleChange}
          required
        />

        <label htmlFor="student-status">Attendance</label>
        <select
          id="student-status"
          name="status"
          value={form.status}
          onChange={handleChange}
          required
        >
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
        </select>

        {actionError && <p className="error-message">{actionError}</p>}
        <div className="form-actions">
          <button className="primary-btn" type="submit" disabled={saving}>
            {saving
              ? 'Saving…'
              : editingId !== null
                ? 'Save Changes'
                : 'Add Student'}
          </button>
          {editingId && (
            <button
              className="secondary-btn"
              type="button"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="page-panel">
        <div className="page-heading">
          <div>
            <h2>All Students</h2>
          </div>
          <button
            className="secondary-btn"
            type="button"
            onClick={() => void refreshStudents()}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="muted" role="status">Loading students…</p>
        ) : error ? (
          <p className="error-message" role="alert">{error}</p>
        ) : students.length === 0 ? (
          <p className="muted">No students available. Add a student above.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Class</th>
                  <th>Marks</th>
                  <th>Attendance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const studentId = student._id ?? student.id
                  return (
                    <tr key={studentId}>
                      <td>{student.name}</td>
                      <td>{student.age}</td>
                      <td>{student.className}</td>
                      <td>{student.marks}%</td>
                      <td>
                        <span
                          className={
                            student.status === 'Present'
                              ? 'status-present'
                              : 'status-absent'
                          }
                        >
                          {student.status}
                        </span>
                      </td>
                      <td className="table-actions">
                        <button
                          className="secondary-btn"
                          type="button"
                          onClick={() => startEditing(student)}
                        >
                          Edit
                        </button>
                        <button
                          className="danger-btn"
                          type="button"
                          onClick={() => void handleDelete(studentId)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default Students
