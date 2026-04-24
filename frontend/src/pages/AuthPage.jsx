import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const submit = async () => {
    setLoading(true)
    try {
      if (tab === 'login') {
        await login(form.username, form.password)
      } else {
        await register(form)
      }
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter') submit() }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse 80% 60% at 50% 0%, #2d1a6e33, transparent), radial-gradient(ellipse 60% 40% at 80% 80%, #7c5cfc11, transparent)'
    }}>
      <div style={{
        width: 420, background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 24, padding: 40, position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, var(--accent), var(--accent2), var(--pink))' }} />

        <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, textAlign: 'center', marginBottom: 8, letterSpacing: -1 }}>
          <span style={{ background: 'linear-gradient(135deg, var(--accent2), var(--pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Aura</span>
        </div>
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 14, marginBottom: 28 }}>Share your world, connect with yours</p>

        {/* Tabs */}
        <div style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', marginBottom: 24 }}>
          {['login', 'signup'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: 10, fontSize: 14, fontWeight: 500, transition: '.2s',
              background: tab === t ? 'var(--accent)' : 'none',
              color: tab === t ? '#fff' : 'var(--muted)'
            }}>{t === 'login' ? 'Sign in' : 'Sign up'}</button>
          ))}
        </div>

        {tab === 'signup' && (
          <div className="field">
            <label>Full name</label>
            <input value={form.name} onChange={set('name')} placeholder="Your Name" onKeyDown={handleKey} />
          </div>
        )}
        <div className="field">
          <label>Username</label>
          <input value={form.username} onChange={set('username')} placeholder="your_username" onKeyDown={handleKey} />
        </div>
        {tab === 'signup' && (
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="you@email.com" onKeyDown={handleKey} />
          </div>
        )}
        <div className="field">
          <label>Password</label>
          <input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" onKeyDown={handleKey} />
        </div>

        <button className="btn-primary" onClick={submit} disabled={loading}>
          {loading ? 'Please wait...' : tab === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </div>
    </div>
  )
}
