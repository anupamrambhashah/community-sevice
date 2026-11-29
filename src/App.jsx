import { BrowserRouter, NavLink, Outlet, Route, Routes } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useStudents } from './context/StudentContext'
import Students from './pages/Students'
import StudentProfile from './pages/StudentProfile'
import StudentReport from './pages/StudentReport'
import Alerts from './pages/Alerts'
import ClassAnalytics from './pages/ClassAnalytics'
import Goals from './pages/Goals'
import { getValidMarks } from './utils/studentAnalytics'
import Attendance from './pages/Attendance'
import Progress from './pages/Progress'
import Login from './pages/Login'
import StudentDashboard from './pages/StudentDashboard'
import './App.css'

function Dashboard() {
  const { students, loading, error, refreshStudents } = useStudents()
  const totalStudents = students.length
  const presentCount = students.filter((student) => student.status === 'Present').length
  const absentCount = students.filter((student) => student.status === 'Absent').length
  const validMarks = students
    .map((student) => getValidMarks(student.marks))
    .filter((marks) => marks !== null)
  const averageMarks = validMarks.length
    ? validMarks.reduce((total, marks) => total + marks, 0) / validMarks.length
    : null
  const statsUnavailable = !students.length && (loading || Boolean(error))

  return (
    <div className="dashboard-page">
      <section className="welcome">
        <div>
          <p className="welcome-kicker">LEARNHUB · STUDENT SUCCESS</p>
          <h2>Every learner has a story.</h2>
          <p>Keep academic progress and classroom attendance in view.</p>
        </div>
        <NavLink className="welcome-action" to="/students">
          Explore students <span aria-hidden="true">→</span>
        </NavLink>
      </section>

      {error && (
        <div className="notice notice-error" role="alert">
          <span>{error}</span>
          <button className="text-button" type="button" onClick={() => void refreshStudents()}>
            Try again
          </button>
        </div>
      )}

      <section className="stats dashboard-stats" aria-label="Student summary">
        <article className="stat-card stat-indigo">
          <div className="stat-card-top"><span className="stat-icon">◎</span><span className="stat-label">ENROLMENT</span></div>
          <p>Total students</p>
          <h2>{statsUnavailable ? '—' : totalStudents}</h2>
          <span className="stat-footnote">Across all classes</span>
        </article>
        <article className="stat-card stat-blue">
          <div className="stat-card-top"><span className="stat-icon">↗</span><span className="stat-label">ACADEMICS</span></div>
          <p>Average marks</p>
          <h2>{statsUnavailable || averageMarks === null ? '—' : `${averageMarks.toFixed(1)}%`}</h2>
          <span className="stat-footnote">Mean of recorded marks</span>
        </article>
        <article className="stat-card stat-green">
          <div className="stat-card-top"><span className="stat-icon">✓</span><span className="stat-label">ATTENDANCE</span></div>
          <p>Present students</p>
          <h2>{statsUnavailable ? '—' : presentCount}</h2>
          <span className="stat-footnote">Marked present</span>
        </article>
        <article className="stat-card stat-amber">
          <div className="stat-card-top"><span className="stat-icon">◷</span><span className="stat-label">ATTENDANCE</span></div>
          <p>Absent students</p>
          <h2>{statsUnavailable ? '—' : absentCount}</h2>
          <span className="stat-footnote">Marked absent</span>
        </article>
      </section>

      {loading && !students.length ? (
        <div className="loading-panel" role="status"><span className="loading-spinner" />Loading live student data…</div>
      ) : error && !students.length ? (
        <section className="empty-state dashboard-empty">
          <span className="empty-icon">!</span>
          <h2>Dashboard data is unavailable</h2>
          <p>Reconnect to the student API to load live performance and attendance insights.</p>
          <button className="secondary-btn" type="button" onClick={() => void refreshStudents()}>Retry connection</button>
        </section>
      ) : students.length === 0 ? (
        <section className="empty-state dashboard-empty">
          <span className="empty-icon">◎</span>
          <h2>Your dashboard is ready</h2>
          <p>Add your first student to see performance and attendance insights.</p>
          <NavLink className="primary-btn button-link" to="/students">Add a student</NavLink>
        </section>
      ) : (
        <DashboardInsights students={students} />
      )}

      {loading && students.length > 0 && <p className="muted refresh-indicator" role="status">Refreshing student data…</p>}
    </div>
  )
}

function DashboardInsights({ students }) {
  const recentStudents = [...students]
    .filter((student) => student.createdAt || student.updatedAt)
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 5)

  return (
    <>
      <section className="dashboard-grid">
        <article className="chart-card performance-chart">
          <div className="section-heading">
            <div><p className="eyebrow">ACADEMIC SNAPSHOT</p><h2>Student performance</h2></div>
            <NavLink to="/progress">View progress <span aria-hidden="true">→</span></NavLink>
          </div>
          <PerformanceChart students={students} />
        </article>

        <article className="chart-card attendance-chart">
          <div className="section-heading">
            <div><p className="eyebrow">CLASSROOM PULSE</p><h2>Attendance overview</h2></div>
            <NavLink to="/attendance">View attendance <span aria-hidden="true">→</span></NavLink>
          </div>
          <AttendanceChart students={students} />
        </article>

        <article className="chart-card class-chart">
          <div className="section-heading">
            <div><p className="eyebrow">MARKS BY CLASS</p><h2>Academic progress</h2></div>
            <span className="chart-caption">Average marks (%)</span>
          </div>
          <ClassPerformanceChart students={students} />
        </article>

        <article className="chart-card activity-card">
          <div className="section-heading">
            <div><p className="eyebrow">LATEST RECORDS</p><h2>Recent activity</h2></div>
            <NavLink to="/students">All students <span aria-hidden="true">→</span></NavLink>
          </div>
          {recentStudents.length ? (
            <ul className="activity-list">
              {recentStudents.map((student) => {
                const updatedAt = new Date(student.updatedAt).getTime()
                const createdAt = new Date(student.createdAt).getTime()
                const updated = Number.isFinite(updatedAt) && Number.isFinite(createdAt) && updatedAt > createdAt
                return (
                  <li key={student._id ?? student.id}>
                    <span className="activity-avatar">{student.name?.trim()?.[0]?.toUpperCase() || 'S'}</span>
                    <span className="activity-copy"><strong>{student.name}</strong><span>{updated ? 'Student record updated' : 'Student added to the roster'}</span></span>
                    <time dateTime={student.updatedAt || student.createdAt}>{formatActivityDate(student.updatedAt || student.createdAt)}</time>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="chart-empty">Activity timestamps are not available for these records.</div>
          )}
        </article>
      </section>
    </>
  )
}

function PerformanceChart({ students }) {
  const data = [...students]
    .map((student) => ({
      name: (student.name || 'Unnamed student').length > 14
        ? `${(student.name || 'Unnamed student').slice(0, 12)}…`
        : student.name || 'Unnamed student',
      marks: getValidMarks(student.marks),
    }))
    .filter((student) => student.marks !== null)
    .sort((a, b) => b.marks - a.marks)
    .slice(0, 8)

  if (!data.length) return <div className="chart-empty">No marks data to display.</div>

  return (
    <div className="chart-container performance-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 4 }}>
          <CartesianGrid stroke="#edf0f5" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: '#8b94a5', fontSize: 11 }} />
          <YAxis type="category" dataKey="name" width={88} tickLine={false} axisLine={false} tick={{ fill: '#596579', fontSize: 11 }} />
          <Tooltip cursor={{ fill: '#f5f6fb' }} formatter={(value) => [`${value}%`, 'Marks']} />
          <Bar dataKey="marks" fill="#6558d3" radius={[0, 5, 5, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function AttendanceChart({ students }) {
  const data = [
    { name: 'Present', value: students.filter((student) => student.status === 'Present').length, color: '#18a77a' },
    { name: 'Absent', value: students.filter((student) => student.status === 'Absent').length, color: '#f29b55' },
  ]
  const total = data.reduce((sum, item) => sum + item.value, 0)

  if (!total) return <div className="chart-empty">No attendance records to display.</div>

  return (
    <div className="attendance-chart-content">
      <div className="chart-container donut-container">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="92%" paddingAngle={3} stroke="none">
              {data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
            </Pie>
            <Tooltip formatter={(value, name) => [value, name]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-label"><strong>{total}</strong><span>students</span></div>
      </div>
      <div className="attendance-legend">
        {data.map((item) => (
          <div className="legend-row" key={item.name}>
            <span className="legend-dot" style={{ backgroundColor: item.color }} />
            <span>{item.name}</span><strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}

function ClassPerformanceChart({ students }) {
  const classes = new Map()
  students.forEach((student) => {
    const marks = getValidMarks(student.marks)
    if (marks === null) return
    const className = student.className || 'Unassigned'
    const current = classes.get(className) || { total: 0, count: 0 }
    current.total += marks
    current.count += 1
    classes.set(className, current)
  })
  const data = [...classes.entries()].map(([className, values]) => ({
    className,
    average: Number((values.total / values.count).toFixed(1)),
  }))

  if (!data.length) return <div className="chart-empty">No class marks data to display.</div>

  return (
    <div className="chart-container class-performance-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 14, bottom: 4, left: -20 }}>
          <CartesianGrid stroke="#edf0f5" vertical={false} />
          <XAxis dataKey="className" tickLine={false} axisLine={false} tick={{ fill: '#687386', fontSize: 11 }} />
          <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: '#8b94a5', fontSize: 11 }} />
          <Tooltip formatter={(value) => [`${value}%`, 'Average marks']} />
          <Bar dataKey="average" fill="#42a9be" radius={[5, 5, 0, 0]} barSize={34} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function formatActivityDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Recently'
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date)
}

function AdminLayout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="LearnHub home">
          <span className="brand-mark">L</span>
          <span><strong>learnhub</strong><small>STUDENT SUCCESS</small></span>
        </NavLink>

        <nav>
          <p className="nav-section-label">WORKSPACE</p>
          <NavLink to="/" end><span className="nav-icon">⌂</span>Overview</NavLink>
          <NavLink to="/students"><span className="nav-icon">◎</span>Students</NavLink>
          <NavLink to="/alerts"><span className="nav-icon">!</span>Alerts</NavLink>
          <NavLink to="/analytics"><span className="nav-icon">▤</span>Analytics</NavLink>
          <NavLink to="/goals"><span className="nav-icon">◎</span>Goals</NavLink>
          <NavLink to="/attendance"><span className="nav-icon">◷</span>Attendance</NavLink>
          <NavLink to="/progress"><span className="nav-icon">▥</span>Progress</NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note"><span>✦</span><p><strong>Small steps, big futures.</strong><br />Every learner counts.</p></div>
          <p className="sidebar-version">LEARNHUB · EDUCATION</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-copy">
            <p className="topbar-kicker">ACADEMIC WORKSPACE</p>
            <h1>Student success portal</h1>
          </div>
          <div className="topbar-actions">
            <span className="today-label">{new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span>
            <NavLink to="/login" className="profile" aria-label="Open demo access">
              <span className="profile-avatar">LH</span><span className="profile-label"><strong>Learning team</strong><small>Administrator</small></span>
            </NavLink>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer>LearnHub Student Success Portal © 2026</footer>
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="students/:studentId/report" element={<StudentReport />} />
          <Route path="students/:studentId" element={<StudentProfile />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="analytics" element={<ClassAnalytics />} />
          <Route path="goals" element={<Goals />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="progress" element={<Progress />} />
        </Route>
        <Route
          path="*"
          element={
            <main className="main-content">
              <h1>Page not found</h1>
              <NavLink to="/">Back to dashboard</NavLink>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App