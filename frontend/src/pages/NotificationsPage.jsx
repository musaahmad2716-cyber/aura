import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'timeago.js'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'

const ICONS = { like: '❤️', comment: '💬', follow: '👤', message: '📩' }
const TEXTS = { like: 'liked your post', comment: 'commented on your post', follow: 'started following you', message: 'sent you a message' }

export default function NotificationsPage() {
  const { user } = useAuth()
  const [notifs, setNotifs] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/users/${user._id}/notifications`)
      .then(r => { setNotifs(r.data); api.put('/users/notifications/read').catch(() => {}) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleClick = (n) => {
    if (n.type === 'follow') navigate(`/profile/${n.sender._id}`)
    else if (n.post) navigate(`/profile/${n.sender._id}`)
    else if (n.type === 'message') navigate('/chat')
  }

  return (
    <div>
      <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>Notifications</h2>
      </div>

      <div style={{ padding: '8px 0' }}>
        {loading && <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>}

        {!loading && notifs.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
            <div>No notifications yet</div>
          </div>
        )}

        {notifs.map(n => (
          <div key={n._id} onClick={() => handleClick(n)} style={{
            display: 'flex', alignItems: 'flex-start', gap: 12,
            padding: '14px 24px', borderBottom: '1px solid var(--border)33',
            cursor: 'pointer', transition: '.15s',
            background: n.read ? 'none' : 'var(--accent)08'
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
            onMouseLeave={e => e.currentTarget.style.background = n.read ? 'none' : 'var(--accent)08'}
          >
            <Avatar user={n.sender} size={42} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, lineHeight: 1.5 }}>
                <strong>{n.sender?.name}</strong> {TEXTS[n.type] || n.type}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{format(n.createdAt)}</div>
            </div>
            <div style={{ fontSize: 20 }}>{ICONS[n.type]}</div>
            {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 6 }} />}
          </div>
        ))}
      </div>
    </div>
  )
}
