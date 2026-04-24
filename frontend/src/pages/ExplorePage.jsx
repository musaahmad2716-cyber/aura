import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'

export default function ExplorePage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/posts/explore').then(r => setPosts(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>Explore</h2>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 3, padding: 3 }}>
          {posts.map(p => (
            <div key={p._id} onClick={() => navigate(`/profile/${p.user._id}`)}
              style={{ aspectRatio: '1', overflow: 'hidden', cursor: 'pointer', borderRadius: 8, position: 'relative', background: 'var(--surface2)' }}>
              {p.image
                ? <img src={p.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: '.2s' }}
                    onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                    onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                  />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, background: p.user?.color + '22' }}>
                    {p.caption?.[0] || '✨'}
                  </div>
              }
              <div style={{
                position: 'absolute', inset: 0, background: '#00000066', opacity: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14,
                color: '#fff', fontSize: 14, fontWeight: 600, borderRadius: 8, transition: '.2s'
              }}
                onMouseEnter={e => e.currentTarget.style.opacity = 1}
                onMouseLeave={e => e.currentTarget.style.opacity = 0}
              >
                <span>❤️ {p.likes?.length || 0}</span>
                <span>💬 {p.comments?.length || 0}</span>
              </div>
            </div>
          ))}
          {posts.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <div>No posts yet</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
