import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import Avatar from '../components/Avatar'
import toast from 'react-hot-toast'

export default function SearchPage() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [following, setFollowing] = useState({})
  const navigate = useNavigate()

  const search = async (val) => {
    setQ(val)
    if (!val.trim()) { setResults([]); return }
    try {
      const res = await api.get(`/users/search?q=${encodeURIComponent(val)}`)
      setResults(res.data)
    } catch {}
  }

  const follow = async (userId) => {
    try {
      const res = await api.post(`/users/${userId}/follow`)
      setFollowing(prev => ({ ...prev, [userId]: res.data.following }))
      toast.success(res.data.following ? 'Following!' : 'Unfollowed')
    } catch { toast.error('Error') }
  }

  return (
    <div>
      <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 16 }}>Find people</h2>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}>🔍</span>
          <input
            value={q}
            onChange={e => search(e.target.value)}
            placeholder="Search by name or username..."
            style={{
              width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '12px 14px 12px 40px', fontSize: 14
            }}
          />
        </div>
      </div>

      <div style={{ padding: '16px 24px' }}>
        {results.map(u => (
          <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, cursor: 'pointer', transition: '.15s', marginBottom: 4 }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <div onClick={() => navigate(`/profile/${u._id}`)}>
              <Avatar user={u} size={44} />
            </div>
            <div style={{ flex: 1 }} onClick={() => navigate(`/profile/${u._id}`)}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{u.name} {u.isPrivate ? '🔒' : ''}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>@{u.username}</div>
            </div>
            <button
              onClick={() => follow(u._id)}
              className={following[u._id] ? 'btn-outline' : 'btn-follow'}
              style={{ padding: '7px 18px', fontSize: 13 }}
            >
              {following[u._id] ? 'Following' : 'Follow'}
            </button>
          </div>
        ))}
        {q && results.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
            <div>No results for "{q}"</div>
          </div>
        )}
        {!q && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>👥</div>
            <div>Search for people to follow</div>
          </div>
        )}
      </div>
    </div>
  )
}
