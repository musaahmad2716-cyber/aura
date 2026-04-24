import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/PostCard'
import StoriesBar from '../components/StoriesBar'
import Avatar from '../components/Avatar'

export default function FeedPage() {
  const { user } = useAuth()
  const { openCreate } = useOutletContext()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/posts/feed')
      .then(r => setPosts(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = (id) => setPosts(p => p.filter(post => post._id !== id))
  const handleCreated = (post) => setPosts(p => [post, ...p])

  return (
    <div>
      {/* Header + stories */}
      <div style={{ padding: '20px 24px 0', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, marginBottom: 16 }}>Home</h2>
        <StoriesBar onAddStory={openCreate} />
      </div>

      <div style={{ padding: '20px 24px' }}>
        {/* Create post bar */}
        <div onClick={openCreate} style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: 16,
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
          cursor: 'pointer', marginBottom: 20, transition: '.15s'
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = '#7c5cfc55'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <Avatar user={user} size={40} />
          <span style={{ color: 'var(--muted)', fontSize: 14, flex: 1 }}>What's on your mind?</span>
          <span style={{ fontSize: 20 }}>🖼️</span>
        </div>

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
            <div className="spinner" />
          </div>
        )}

        {!loading && posts.length === 0 && (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🌙</div>
            <div style={{ fontSize: 15 }}>Follow people to see their posts here</div>
          </div>
        )}

        {posts.map(p => <PostCard key={p._id} post={p} onDelete={handleDelete} />)}
      </div>
    </div>
  )
}
