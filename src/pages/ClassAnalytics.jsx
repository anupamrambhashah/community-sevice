import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import { useStudents } from '../context/StudentContext'
import { getClassAnalytics, getValidMarks } from '../utils/studentAnalytics'

function ClassAnalytics() {
  const { students, loading, error } = useStudents()
  const classes = getClassAnalytics(students)
  const chartData = classes
    .filter((classStats) => classStats.averageMarks !== null)
    .map(({ className, averageMarks }) => ({ className, averageMarks }))

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CLASSROOM INSIGHTS</p>
          <h1>Class-wise analytics</h1>
          <p>Compare class sizes and the marks recorded for each class.</p>
        </div>
      </div>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      {loading ? (
        <div className="loading-panel" role="status"><span className="loading-spinner" />Calculating class analytics…</div>
      ) : error && !students.length ? (
        <div className="empty-state page-empty">
          <span className="empty-icon">!</span>
          <h2>Student records are unavailable</h2>
          <p>Connect to the student API to calculate class analytics.</p>
        </div>
      ) : !students.length ? (
        <div className="empty-state page-empty">
          <span className="empty-icon">▥</span>
          <h2>No class data yet</h2>
          <p>Class analytics will appear once student records are available.</p>
          <Link className="primary-btn button-link" to="/students">Manage students</Link>
        </div>
      ) : (
        <>
          <section className="stats analytics-stats" aria-label="Class analytics summary">
            <article className="stat-card stat-indigo">
              <p>Students</p>
              <h2>{students.length}</h2>
              <span className="stat-footnote">Across all records</span>
            </article>
            <article className="stat-card stat-blue">
              <p>Classes represented</p>
              <h2>{classes.length}</h2>
              <span className="stat-footnote">Includes unassigned records</span>
            </article>
            <article className="stat-card stat-green">
              <p>Marks recorded</p>
              <h2>{students.filter((student) => getValidMarks(student.marks) !== null).length}</h2>
              <span className="stat-footnote">Valid values from 0 to 100</span>
            </article>
          </section>

          <div className="analytics-layout">
            <article className="chart-card class-comparison-card">
              <div className="section-heading">
                <div><p className="eyebrow">AVERAGE MARKS</p><h2>Compare classes</h2></div>
                <span className="chart-caption">Average (%)</span>
              </div>
              {chartData.length ? (
                <div className="chart-container analytics-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 16, right: 12, bottom: 8, left: -14 }}>
                      <CartesianGrid stroke="#edf0f5" vertical={false} />
                      <XAxis dataKey="className" tickLine={false} axisLine={false} tick={{ fill: '#687386', fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: '#8b94a5', fontSize: 11 }} />
                      <Tooltip formatter={(value) => [`${value}%`, 'Average marks']} />
                      <Bar dataKey="averageMarks" fill="#6558d3" radius={[5, 5, 0, 0]} barSize={38} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="chart-empty">No valid marks are available to compare.</div>
              )}
            </article>

            <section className="roster-panel class-breakdown">
              <div className="roster-header">
                <div>
                  <p className="eyebrow">CLASS BREAKDOWN</p>
                  <h2>Recorded classes</h2>
                  <p>Missing class names are grouped as Unassigned. Missing marks are excluded from mark statistics.</p>
                </div>
              </div>
              <div className="table-wrapper">
                <table className="analytics-table">
                  <thead>
                    <tr><th>Class</th><th>Students</th><th>Average</th><th>Highest</th><th>Lowest</th></tr>
                  </thead>
                  <tbody>
                    {classes.map((classStats) => (
                      <tr key={classStats.className}>
                        <td><strong>{classStats.className}</strong></td>
                        <td>{classStats.studentCount}</td>
                        <td>{classStats.averageMarks === null ? '—' : `${classStats.averageMarks}%`}</td>
                        <td>{classStats.highestMarks === null ? '—' : `${classStats.highestMarks}%`}</td>
                        <td>{classStats.lowestMarks === null ? '—' : `${classStats.lowestMarks}%`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}
    </section>
  )
}

export default ClassAnalytics
