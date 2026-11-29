import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudents } from '../context/StudentContext'
import { getGoalProgress, getValidMarks } from '../utils/studentAnalytics'

function Goals() {
  const { students, loading, error, updateStudent } = useStudents()
  const [goalDrafts, setGoalDrafts] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  const getDraft = (student, studentId) => (
    Object.hasOwn(goalDrafts, studentId)
      ? goalDrafts[studentId]
      : student.goalMarks === null || student.goalMarks === undefined
        ? ''
        : String(student.goalMarks)
  )

  const saveGoal = async (event, student) => {
    event.preventDefault()
    const studentId = student._id ?? student.id
    const rawGoal = getDraft(student, studentId).trim()
    const goalMarks = Number(rawGoal)

    if (!rawGoal || !Number.isFinite(goalMarks) || goalMarks < 0 || goalMarks > 100) {
      setActionError('Enter an academic target from 0 to 100.')
      setNotice('')
      return
    }

    setSavingId(studentId)
    setActionError('')
    setNotice('')
    try {
      await updateStudent(studentId, { goalMarks })
      setGoalDrafts((current) => ({ ...current, [studentId]: String(goalMarks) }))
      setNotice(`Target saved for ${student.name}.`)
    } catch (saveError) {
      setActionError(saveError.message)
    } finally {
      setSavingId(null)
    }
  }

  const removeGoal = async (student) => {
    const studentId = student._id ?? student.id
    setSavingId(studentId)
    setActionError('')
    setNotice('')
    try {
      await updateStudent(studentId, { goalMarks: null })
      setGoalDrafts((current) => ({ ...current, [studentId]: '' }))
      setNotice(`Target removed for ${student.name}.`)
    } catch (removeError) {
      setActionError(removeError.message)
    } finally {
      setSavingId(null)
    }
  }

  const studentsWithGoals = students.filter(
    (student) => getValidMarks(student.goalMarks) !== null
  ).length

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">INDIVIDUAL LEARNING TARGETS</p>
          <h1>Student goal tracker</h1>
          <p>Set an academic marks target and compare it with each student’s current marks.</p>
        </div>
      </div>

      {notice && <p className="notice notice-success" role="status">{notice}</p>}
      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}
      {error && <p className="notice notice-error" role="alert">{error}</p>}

      {!loading && !error && students.length > 0 && (
        <p className="goal-summary">
          <strong>{studentsWithGoals}</strong> of {students.length} students have a saved target. Targets are stored with the student record.
        </p>
      )}

      {loading ? (
        <div className="loading-panel" role="status"><span className="loading-spinner" />Loading student goals…</div>
      ) : error && !students.length ? (
        <div className="empty-state page-empty">
          <span className="empty-icon">!</span>
          <h2>Student records are unavailable</h2>
          <p>Connect to the student API to manage academic targets.</p>
        </div>
      ) : !students.length ? (
        <div className="empty-state page-empty">
          <span className="empty-icon">◎</span>
          <h2>No students to track</h2>
          <p>Add a student before setting an academic target.</p>
          <Link className="primary-btn button-link" to="/students">Manage students</Link>
        </div>
      ) : (
        <section className="roster-panel goals-panel">
          <div className="table-wrapper">
            <table className="goals-table">
              <thead>
                <tr><th>Student</th><th>Class</th><th>Current marks</th><th>Academic target</th><th>Progress</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const studentId = student._id ?? student.id
                  const marks = getValidMarks(student.marks)
                  const target = getValidMarks(student.goalMarks)
                  const hasSavedTarget = student.goalMarks !== null &&
                    student.goalMarks !== undefined &&
                    student.goalMarks !== ''
                  const progress = getGoalProgress(student.marks, student.goalMarks)
                  const draft = getDraft(student, studentId)

                  return (
                    <tr key={studentId}>
                      <td><Link className="student-name-link" to={`/students/${studentId}`}>{student.name}</Link></td>
                      <td>{student.className || 'Unassigned'}</td>
                      <td>{marks === null ? '—' : `${marks}%`}</td>
                      <td>
                        <form className="goal-form" onSubmit={(event) => void saveGoal(event, student)}>
                          <label className="visually-hidden" htmlFor={`goal-${studentId}`}>Target marks for {student.name}</label>
                          <input
                            id={`goal-${studentId}`}
                            type="number"
                            min="0"
                            max="100"
                            step="any"
                            value={draft}
                            onChange={(event) => {
                              setGoalDrafts((current) => ({ ...current, [studentId]: event.target.value }))
                              setActionError('')
                            }}
                            placeholder="0–100"
                          />
                          <span>%</span>
                        </form>
                      </td>
                      <td>
                        {progress ? (
                          <div className="goal-progress" aria-label={`${progress.progressPercent}% of target`}>
                            <div
                              className={`goal-progress-track ${progress.achieved ? 'goal-achieved' : ''}`}
                              role="progressbar"
                              aria-valuemin="0"
                              aria-valuemax="100"
                              aria-valuenow={progress.progressPercent}
                              aria-label={`${student.name} goal progress`}
                            >
                              <span style={{ width: `${progress.progressPercent}%` }} />
                            </div>
                            <span>{progress.achieved ? 'Target reached' : `${progress.pointsRemaining} points to target`}</span>
                          </div>
                        ) : !hasSavedTarget ? (
                          <span className="goal-unset">No target set</span>
                        ) : (
                          <span className="goal-unset">{target === null ? 'Target value unavailable' : 'Marks unavailable'}</span>
                        )}
                      </td>
                      <td>
                        <div className="goal-actions">
                          <button
                            className="table-action"
                            type="button"
                            onClick={(event) => {
                              const form = event.currentTarget.closest('tr')?.querySelector('form')
                              form?.requestSubmit()
                            }}
                            disabled={savingId === studentId}
                          >
                            {savingId === studentId ? 'Saving…' : 'Save'}
                          </button>
                          {hasSavedTarget && (
                            <button
                              className="table-action table-action-danger"
                              type="button"
                              onClick={() => void removeGoal(student)}
                              disabled={savingId === studentId}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="table-summary">Progress is current marks divided by target, capped at 100%. A target of 0% is treated as reached.</p>
        </section>
      )}
    </section>
  )
}

export default Goals
