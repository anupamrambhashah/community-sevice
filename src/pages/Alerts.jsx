import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useStudents } from '../context/StudentContext'
import { getStudentsBelowThreshold, getValidMarks } from '../utils/studentAnalytics'

function Alerts() {
  const { students, loading, error } = useStudents()
  const [threshold, setThreshold] = useState('60')
  const numericThreshold = threshold === '' ? null : Number(threshold)
  const thresholdValid = numericThreshold !== null &&
    Number.isFinite(numericThreshold) &&
    numericThreshold >= 0 &&
    numericThreshold <= 100
  const studentsToReview = thresholdValid
    ? getStudentsBelowThreshold(students, numericThreshold)
    : []
  const unavailableMarksCount = students.filter(
    (student) => getValidMarks(student.marks) === null
  ).length

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACADEMIC SUPPORT</p>
          <h1>Performance alerts</h1>
          <p>Find records below a teacher-selected marks threshold.</p>
        </div>
      </div>

      <div className="alert-guidance">
        <span className="alert-guidance-icon">i</span>
        <p>This is a configurable screening rule, not a diagnosis or prediction. Review each student’s context before deciding on support.</p>
      </div>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      <section className="alert-controls">
        <div>
          <p className="eyebrow">REVIEW RULE</p>
          <h2>Marks below threshold</h2>
          <p>Students with valid marks strictly below this value are listed.</p>
        </div>
        <label className="threshold-control">
          <span>Threshold (%)</span>
          <input
            type="number"
            min="0"
            max="100"
            step="1"
            value={threshold}
            onChange={(event) => setThreshold(event.target.value)}
            aria-label="Marks alert threshold"
          />
        </label>
      </section>

      {!thresholdValid && (
        <p className="field-error" role="alert">Enter a threshold from 0 to 100.</p>
      )}
      {unavailableMarksCount > 0 && (
        <p className="muted alert-data-note">
          {unavailableMarksCount} record{unavailableMarksCount === 1 ? '' : 's'} with missing or invalid marks {unavailableMarksCount === 1 ? 'is' : 'are'} excluded from this rule.
        </p>
      )}

      {loading ? (
        <div className="loading-panel" role="status"><span className="loading-spinner" />Evaluating student records…</div>
      ) : error && !students.length ? (
        <div className="empty-state page-empty">
          <span className="empty-icon">!</span>
          <h2>Student records are unavailable</h2>
          <p>Connect to the student API to evaluate academic records.</p>
        </div>
      ) : !students.length ? (
        <div className="empty-state page-empty">
          <span className="empty-icon">◎</span>
          <h2>No student records yet</h2>
          <p>Add students to evaluate marks against this review threshold.</p>
          <Link className="primary-btn button-link" to="/students">Manage students</Link>
        </div>
      ) : !thresholdValid ? null : studentsToReview.length ? (
        <section className="attention-section">
          <div className="attention-heading">
            <h2>Students to review</h2>
            <span>{studentsToReview.length} below threshold</span>
          </div>
          <div className="attention-list">
            {studentsToReview.map(({ student, marks }) => (
              <article className="attention-card" key={student._id ?? student.id}>
                <span className="student-avatar">{student.name?.trim()?.[0]?.toUpperCase() || 'S'}</span>
                <div className="attention-student">
                  <Link to={`/students/${student._id ?? student.id}`}>{student.name}</Link>
                  <span>{student.className || 'Unassigned'} · {marks}% marks</span>
                </div>
                <p className="attention-reason">
                  {marks}% is below the selected review threshold of {numericThreshold}%.
                </p>
                <span className="attention-badge">Review</span>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <div className="empty-state page-empty">
          <span className="empty-icon">✓</span>
          <h2>No records below {numericThreshold}%</h2>
          <p>No student with valid marks falls below the selected threshold.</p>
        </div>
      )}
    </section>
  )
}

export default Alerts
