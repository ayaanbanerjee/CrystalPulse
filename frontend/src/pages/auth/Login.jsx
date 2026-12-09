import { useState } from 'react'
import Icon from '../../components/shared/Icon'
import { fetchEmployeeByEmail, fetchManagerByEmail } from '../../services/employeeService'

export default function Login({ onSignIn }) {
  const [role, setRole] = useState('employee')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const DEMO_PASSWORD = role === 'manager' ? 'PulseManager24!' : 'PulseEmployee24!'

  const fillDemo = () => {
    setEmail(role === 'manager' ? 'manager@crystalpulse.io' : 'employee@crystalpulse.io')
    setPassword(DEMO_PASSWORD)
    setMessage("Demo credentials added. You're ready to sign in.")
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const demoPassword = role === 'manager' ? 'PulseManager24!' : 'PulseEmployee24!'

    if (password !== demoPassword) {
      setMessage(`Incorrect password. Use the demo password for the ${role} role.`)
      return
    }

    setLoading(true)
    setMessage('')
    try {
      const user = role === 'manager'
        ? await fetchManagerByEmail(email)
        : await fetchEmployeeByEmail(email)
      if (!user) {
        setMessage('No account found with that email. Check the email and try again.')
        return
      }
      onSignIn(user)
    } catch (err) {
      if (err.code === 'PGRST116') {
        setMessage('No account found with that email. Check the email and try again.')
      } else {
        setMessage(`Sign-in error: ${err.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-shell">
      <section className="brand-panel" aria-label="CrystalPulse introduction">
        <div className="brand-topline">
          <a className="brand-lockup" href="#home" aria-label="CrystalPulse home">
            <span className="brand-mark"><span /><span /><span /><span /></span>
            <span>crystal<span className="brand-light">pulse</span></span>
          </a>
          <span className="brand-edition">WORKSPACE <i /> 2025</span>
        </div>

        <div className="brand-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> CLARITY IN EVERY CONNECTION</span>
          <h1>Work flows<br />better <span>together.</span></h1>
          <p>A calmer way to bring your team, your work, and your next big idea into focus.</p>
          <div className="brand-proof"><span className="proof-icon"><Icon name="spark" size={16} /></span><span>One clear view of everything that moves you forward.</span></div>
        </div>

        <div className="artwork" aria-hidden="true">
          <div className="art-halo" />
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="orbit-node node-a" /><div className="orbit-node node-b" /><div className="orbit-node node-c" />
          <div className="crystal crystal-back"><div /></div>
          <div className="crystal crystal-main"><div /><span className="crystal-shine" /></div>
          <div className="crystal crystal-side"><div /></div>
          <div className="art-star star-one">✳</div><div className="art-star star-two">✦</div>
          <div className="art-label"><span className="label-line" /><span>GOOD WORK, IN MOTION</span></div>
        </div>

        <footer className="brand-footer"><span>Thoughtfully made for teams in motion.</span><span className="footer-coordinates">37°46′49″N &nbsp; 122°25′09″W</span></footer>
      </section>

      <section className="form-panel" aria-label="Sign in">
        <div className="form-topline"><span className="secure-note"><span className="secure-dot" /> YOUR WORKSPACE AWAITS</span><a className="help-link" href="mailto:hello@crystalpulse.io">Need help?</a></div>

        <div className="form-wrap">
          <div className="form-heading">
            <span className="heading-icon"><Icon name="spark" size={19} /></span>
            <p className="form-kicker">WELCOME BACK</p>
            <h2>Sign in to your<br /><span>space.</span></h2>
            <p className="form-subtitle">Enter any team member's email with the shared demo password.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <fieldset className="role-fieldset">
              <legend>Your role</legend>
              <div className="role-switch" role="group" aria-label="Choose your role">
                <button type="button" className={`role-option ${role === 'employee' ? 'selected' : ''}`} onClick={() => { setRole('employee'); setMessage('') }} aria-pressed={role === 'employee'}>
                  <span className="role-avatar employee-avatar">E</span><span>Employee</span>{role === 'employee' && <Icon name="check" size={15} className="role-check" />}
                </button>
                <button type="button" className={`role-option ${role === 'manager' ? 'selected' : ''}`} onClick={() => { setRole('manager'); setMessage('') }} aria-pressed={role === 'manager'}>
                  <span className="role-avatar manager-avatar">M</span><span>Manager</span>{role === 'manager' && <Icon name="check" size={15} className="role-check" />}
                </button>
              </div>
            </fieldset>

            <label className="field-label" htmlFor="email">Work email</label>
            <div className="input-wrap"><Icon name="mail" size={18} /><input id="email" type="email" placeholder="you@company.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>

            <div className="password-label-row"><label className="field-label" htmlFor="password">Password</label><a href="mailto:hello@crystalpulse.io?subject=Password%20reset" className="forgot-link">Forgot password?</a></div>
            <div className="input-wrap"><Icon name="lock" size={18} /><input id="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /><button className="visibility-toggle" type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}><Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} /></button></div>

            <button className="sign-in-button" type="submit" disabled={loading}>
              <span>{loading ? 'Signing in…' : 'Sign in'}</span>
              <span className="button-arrow"><Icon name="arrow" size={18} /></span>
            </button>
            <p className="form-message" role="status" aria-live="polite">{message}</p>
          </form>

          <div className="demo-card">
            <div className="demo-heading"><span className="demo-badge"><Icon name="spark" size={14} /></span><span>Just taking a look?</span><span className="demo-tag">EVALUATOR ACCESS</span></div>
            <p>Enter any {role} email. The shared demo password is <strong>{DEMO_PASSWORD}</strong></p>
            <button className="demo-button" type="button" onClick={fillDemo}><span>Fill {role} demo credentials</span><Icon name="arrow" size={15} /></button>
          </div>

          <p className="signup-note">New to CrystalPulse? <a href="mailto:hello@crystalpulse.io?subject=Workspace%20access">Request workspace access <Icon name="arrow" size={13} /></a></p>
        </div>

        <div className="form-footer"><span>© 2025 CrystalPulse, Inc.</span><div><a href="mailto:hello@crystalpulse.io?subject=Privacy">Privacy</a><span className="footer-separator">·</span><a href="mailto:hello@crystalpulse.io?subject=Terms">Terms</a></div></div>
      </section>
    </main>
  )
}
