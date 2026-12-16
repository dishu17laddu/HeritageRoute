import { useState } from 'react'
import './App.css'

function Login({ onBack, onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    const endpoint = isLogin ? 'login' : 'register'

    const requestData = isLogin
      ? { email, password }
      : { fullName, email, password }

    try {
      const API =
        import.meta.env.VITE_API_URL ||
        'https://heritageroute.onrender.com/api'

      const response = await fetch(
        `${API}/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Something went wrong')
        return
      }

      if (isLogin) {
        localStorage.setItem('heritageToken', data.token)

        localStorage.setItem(
          'heritageUser',
          JSON.stringify(data.user)
        )

        setMessage(`Welcome back, ${data.user.fullName}!`)
        onLoginSuccess(data.user)
      } else {
        setMessage('Registration successful! You can now login.')
        setIsLogin(true)
        setFullName('')
        setPassword('')
      }
    } catch (error) {
      console.error('Authentication error:', error)
      setMessage('Cannot connect to server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <button
        className="auth-back-btn"
        onClick={onBack}
        type="button"
      >
        ← Back to Home
      </button>

      <div className="auth-card">
        <div className="auth-logo">
          Heritage<span>Route</span>
        </div>

        <div className="auth-icon">🏛️</div>

        <h1>{isLogin ? 'Welcome Back!' : 'Create Account'}</h1>

        <p className="auth-description">
          {isLogin
            ? "Continue your journey through India's rich heritage."
            : "Join HeritageRoute and explore India's cultural treasures."}
        </p>

        <div className="auth-tabs">
          <button
            className={isLogin ? 'active' : ''}
            onClick={() => {
              setIsLogin(true)
              setMessage('')
            }}
            type="button"
          >
            Login
          </button>

          <button
            className={!isLogin ? 'active' : ''}
            onClick={() => {
              setIsLogin(false)
              setMessage('')
            }}
            type="button"
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="auth-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength="2"
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label>Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength="8"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {message && (
            <p role="status" aria-live="polite">
              {message}
            </p>
          )}

          {isLogin && (
            <div className="forgot-password">
              <button
                type="button"
                onClick={() =>
                  setMessage('Password recovery is coming soon.')
                }
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            className="auth-submit-btn"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isLogin
                ? 'Login to Account'
                : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin
            ? "Don't have an account?"
            : 'Already have an account?'}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setMessage('')
            }}
          >
            {isLogin ? 'Register Now' : 'Login'}
          </button>
        </p>

        <div className="auth-footer">
          Explore History • Experience Heritage
        </div>
      </div>
    </div>
  )
}

export default Login