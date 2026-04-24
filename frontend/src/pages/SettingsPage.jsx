import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const doLogout = () => {
    logout()
    navigate('/login')
    toast.success('Signed out')
  }

  return (
    <div>
      <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>Settings</h2>
      </div>

      <div style={{ padding: 24, maxWidth: 560 }}>
        {[
          {
            title: 'Account',
            items: [
              { label: 'Edit profile', desc: 'Name, bio, profile picture', action: () => navigate(`/profile/${user._id}`), btn: 'Edit' },
            ]
          },
          {
            title: 'Privacy',
            items: [
              { label: 'Private account', desc: user.isPrivate ? 'Your account is private' : 'Your account is public', action: () => navigate(`/profile/${user._id}`), btn: user.isPrivate ? 'Public' : 'Private' },
            ]
          },
          {
            title: 'Support',
            items: [
              { label: 'About Aura', desc: 'Version 1.0.0', action: () => toast.success('Built with ❤️'), btn: 'View' },
            ]
          }
        ].map(section => (
          <div key={section.title} style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 12 }}>{section.title}</div>
            {section.items.map(item => (
              <div key={item.label} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 16px', background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 12, marginBottom: 8
              }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{item.desc}</div>
                </div>
                <button className="btn-outline" onClick={item.action} style={{ padding: '7px 16px', fontSize: 13 }}>{item.btn}</button>
              </div>
            ))}
          </div>
        ))}

        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 12 }}>Account Actions</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#f87171' }}>Sign out</div>
            <button onClick={doLogout} style={{ fontSize: 13, color: '#f87171', padding: '7px 16px', border: '1px solid #f8717144', borderRadius: 10, cursor: 'pointer' }}>Sign out</button>
          </div>
        </div>
      </div>
    </div>
  )
}
