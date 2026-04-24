import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import Avatar from './Avatar'
import toast from 'react-hot-toast'

export default function RightPanel() {
  const [suggestions, setSuggestions] = useState([])
  const [following, setFollowing] = useState({})
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/users/suggestions').then(r => setSuggestions(r.data)).catch(() => {})
  }, [])

  const follow = async (userId) => {
    try {
      const res = await api.post(`/users/${userId}/follow`)
      setFollowing(prev => ({ ...prev, [userId]: res.data.following }))
      toast.success(res.data.following ? 'Following!' : 'Unfollowed')
    } catch { toast.error('Error') }
  }

  return (
    <aside className="right-panel">
      <div style={{ marginBottom: 28 }}>
        <div className="panel-title">Suggested for you</div>
        {suggestions.map(u => (
          <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ cursor: 'pointer' }} onClick={() => navigate(`/profile/${u._id}`)}>
              <Avatar user={u} size={36} />
            </div>
            <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => navigate(`/profile/${u._id}`)}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{u.name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>@{u.username}</div>
            </div>
            <button
              onClick={() => follow(u._id)}
              style={{
                fontSize: 13, fontWeight: 600,
                color: following[u._id] ? 'var(--muted)' : 'var(--accent)',
                padding: '5px 14px',
                border: `1px solid ${following[u._id] ? 'var(--border)' : 'var(--accent)44'}`,
                borderRadius: 20, transition: '.15s'
              }}
            >
              {following[u._id] ? 'Following' : 'Follow'}
            </button>
          </div>
        ))}
        {suggestions.length === 0 && (
          <div style={{ color: 'var(--muted)', fontSize: 13 }}>No suggestions</div>
        )}
      </div>
    </aside>
  )
}
