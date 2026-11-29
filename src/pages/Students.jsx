import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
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
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [marksSort, setMarksSort] = useState('desc')

  const classes = useMemo(
    () => [...new Set(students.map((student) => student.className).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b)),
    [students]
  )

  const visibleStudents = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return students
      .filter((student) => student.name.toLocaleLowerCase().includes(query))
      .filter((student) => !classFilter || student.className === classFilter)
      .sort((a, b) => {
        const difference = Number(a.marks) - Number(b.marks)
        return marksSort === 'asc' ? difference : -difference
      })
  }, [students, search, classFilter, marksSort])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setActionError('')
  }

  const resetForm = () => {
    setForm(emptyStudent)
    setEditingId(null)
    setActionError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const className = form.className.trim()
    const age = Number(form.age)
    const marks = Number(form.marks)

    if (!name || !className) {
      setActionError('Enter a student name and class.')
      return
    }
    if (!Number.isInteger(age) || age < 1) {
      setActionError('Age must be a whole number greater than zero.')
      return
    }
    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
      setActionError('Marks must be a number between 0 and 100.')
      return
    }

    setSaving(true)
    setActionError('')
    setNotice('')
    const studentData = { name, age, className, marks, status: form.status }

    try {
      if (editingId !== null) {
        await updateStudent(editingId, studentData)
        setNotice(`${name}’s record has been updated.`)
      } else {
        await addStudent(studentData)
        setNotice(`${name} has been added to the student roster.`)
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
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.name}’s student record? This cannot be undone.`)) return

    setActionError('')
    setNotice('')
    try {
      await deleteStudent(student._id ?? student.id)
      setNotice(`${student.name}’s record has been deleted.`)
    } catch (deleteError) {
      setActionError(deleteError.message)
    }
  }

  return (
    <section className="page">
      <div className="page-heading students-heading">
        <div>
          <p className="eyebrow">ROSTER MANAGEMENT</p>
          <h1>Students</h1>
          <p>Manage student records, academic results, and attendance.</p>
        </div>
        <span className="record-count"><strong>{students.length}</strong> {students.length === 1 ? 'student' : 'students'} in roster</span>
      </div>

      {notice && <p className="notice notice-success" role="status">{notice}</p>}
      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}
      {error && <p className="notice notice-error" role="alert">{error}</p>}

      <div className="student-management-grid">
        <form className="student-form" onSubmit={handleSubmit}>
          <div className="form-heading">
            <span className="form-heading-icon">{editingId !== null ? '✎' : '+'}</span>
            <div>
              <p className="eyebrow">{editingId !== null ? 'EDIT RECORD' : 'NEW RECORD'}</p>
              <h2>{editingId !== null ? 'Update student' : 'Add a student'}</h2>
            </div>
          </div>

          <label htmlFor="student-name">Full name</label>
          <input
            id="student-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            maxLength="100"
            autoComplete="name"
            placeholder="e.g. Aanya Sharma"
          />

          <div className="form-field-row">
            <div className="form-field">
              <label htmlFor="student-age">Age</label>
              <input
                id="student-age"
                name="age"
                type="number"
                min="1"
                step="1"
                value={form.age}
                onChange={handleChange}
                required
                placeholder="18"
              />
            </div>
            <div className="form-field">
              <label htmlFor="student-class">Class</label>
              <input
                id="student-class"
                name="className"
                value={form.className}
                onChange={handleChange}
                required
                maxLength="100"
                placeholder="e.g. CSE-A"
              />
            </div>
          </div>

          <div className="form-field-row">
            <div className="form-field">
              <label htmlFor="student-marks">Marks (%)</label>
              <input
                id="student-marks"
                name="marks"
                type="number"
                min="0"
                max="100"
                step="any"
                value={form.marks}
                onChange={handleChange}
                required
                placeholder="0–100"
              />
            </div>
            <div className="form-field">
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
            </div>
          </div>

          <div className="form-actions">
            <button className="primary-btn" type="submit" disabled={saving}>
              {saving ? 'Saving…' : editingId !== null ? 'Save changes' : 'Add student'}
            </button>
            {editingId !== null && (
              <button className="secondary-btn" type="button" onClick={resetForm} disabled={saving}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <section className="roster-panel">
          <div className="roster-header">
            <div>
              <p className="eyebrow">STUDENT DIRECTORY</p>
              <h2>All students</h2>
              <p>Search and organize your student records.</p>
            </div>
            <button
              className="secondary-btn refresh-btn"
              type="button"
              onClick={() => void refreshStudents()}
              disabled={loading}
            >
              {loading ? 'Loading…' : '↻ Refresh'}
            </button>
          </div>

          <div className="student-filters">
            <label className="search-field">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="Search students by name"
                placeholder="Search by name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label className="filter-field">
              <span className="visually-hidden">Filter by class</span>
              <select value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>
                <option value="">All classes</option>
                {classes.map((className) => <option key={className} value={className}>{className}</option>)}
              </select>
            </label>
            <label className="filter-field">
              <span className="visually-hidden">Sort by marks</span>
              <select value={marksSort} onChange={(event) => setMarksSort(event.target.value)}>
                <option value="desc">Highest marks</option>
                <option value="asc">Lowest marks</option>
              </select>
            </label>
          </div>

          {loading && !students.length ? (
            <div className="loading-panel compact-loading" role="status"><span className="loading-spinner" />Loading student records…</div>
          ) : error && !students.length ? (
            <div className="empty-state roster-empty">
              <span className="empty-icon">!</span>
              <h3>Student records are unavailable</h3>
              <p>Reconnect to the student API to load the roster.</p>
              <button className="secondary-btn" type="button" onClick={() => void refreshStudents()}>Retry connection</button>
            </div>
          ) : !error && !students.length ? (
            <div className="empty-state roster-empty">
              <span className="empty-icon">◎</span>
              <h3>No students yet</h3>
              <p>Complete the form to add your first student to the roster.</p>
            </div>
          ) : !error && !visibleStudents.length ? (
            <div className="empty-state roster-empty">
              <span className="empty-icon">⌕</span>
              <h3>No matching students</h3>
              <p>Try a different name or class filter.</p>
            </div>
          ) : (
            <div className="table-wrapper roster-table-wrapper">
              <table className="roster-table">
                <thead>
                  <tr><th>Student</th><th>Age</th><th>Class</th><th>Marks</th><th>Attendance</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {visibleStudents.map((student) => {
                    const studentId = student._id ?? student.id
                    return (
                      <tr key={studentId}>
                        <td>
                          <Link className="student-name-link" to={`/students/${studentId}`}>
                            <span className="student-avatar">{student.name?.trim()?.[0]?.toUpperCase() || 'S'}</span>
                            <span>{student.name}</span>
                          </Link>
                        </td>
                        <td>{student.age}</td>
                        <td><span className="class-tag">{student.className}</span></td>
                        <td><strong className="marks-value">{student.marks}%</strong></td>
                        <td><span className={`status-badge ${student.status === 'Present' ? 'status-present' : 'status-absent'}`}>{student.status}</span></td>
                        <td className="table-actions">
                          <button className="table-action" type="button" onClick={() => startEditing(student)} aria-label={`Edit ${student.name}`}>Edit</button>
                          <button className="table-action table-action-danger" type="button" onClick={() => void handleDelete(student)} aria-label={`Delete ${student.name}`}>Delete</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          {!loading && students.length > 0 && !error && (
            <p className="table-summary">Showing {visibleStudents.length} of {students.length} students</p>
          )}
        </section>
      </div>
    </section>
  )
}

export default Students
