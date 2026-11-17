import { Link } from 'react-router-dom'

function Login() {
  return (
    <main className="standalone-page">
      <section className="login-card">
        <h1>Welcome to LearnHub</h1>
        <p>
          Authentication is not configured in this project. These demo links
          do not verify a username or password.
        </p>
        <Link className="primary-btn button-link" to="/">
          Open Admin Portal
        </Link>
        <Link className="secondary-btn button-link" to="/student-dashboard">
          Open Student Dashboard
        </Link>
      </section>
    </main>
  )
}

export default Login
