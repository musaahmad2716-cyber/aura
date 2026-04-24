import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'timeago.js'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import toast from 'react-hot-toast'

export default function PostCard({ post: initial, onDelete }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(initial)
  const [showComments, setShowComments] = useState(false)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const liked = post.likes?.includes(user._id)

  const toggleLike = async () => {
    try {
      const res = await api.post(`/posts/${post._id}/like`)
      setPost(p => ({
        ...p,
        likes: res.data.liked
          ? [...(p.likes || []), user._id]
          : (p.likes || []).filter(id => id !== user._id)
      }))
    } catch { toast.error('Error') }
  }

  const addComment = async () => {
    if (!comment.trim()) return
    setSubmitting(true)
    try {
      const res = await api.post(`/posts/${post._id}/comment`, { text: comment })
      setPost(p => ({ ...p, comments: [...(p.comments || []), res.data] }))
      setComment('')
    } catch { toast.error('Error') }
    finally { setSubmitting(false) }
  }

  const deletePost = async () => {
    if (!confirm('Delete this post?')) return
    try {
      await api.delete(`/posts/${post._id}`)
      toast.success('Deleted')
      onDelete?.(post._id)
    } catch { toast.error('Error') }
  }

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px' }}>
        <div style={{ cursor: 'pointer' }} onClick={() => navigate(`/profile/${post.user._id}`)}>
          <Avatar user={post.user} size={40} />
        </div>
        <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => navigate(`/profile/${post.user._id}`)}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{post.user.name}</div>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>@{post.user.username} · {format(post.createdAt)}</div>
        </div>
        {post.user._id === user._id && (
          <button onClick={deletePost} style={{ color: 'var(--muted)', fontSize: 20, padding: '4px 8px', borderRadius: 8 }}>⋯</button>
        )}
      </div>

      {/* Image */}
      {post.image && <img src={post.image} alt="post" style={{ width: '100%', maxHeight: 480, objectFit: 'cover' }} />}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 4, padding: '10px 12px 4px' }}>
        {[
          { icon: liked ? '❤️' : '🤍', count: post.likes?.length || 0, action: toggleLike, active: liked },
          { icon: '💬', count: post.comments?.length || 0, action: () => setShowComments(p => !p) },
          { icon: '↗️', count: null, action: () => { navigator.clipboard?.writeText(window.location.origin + `/profile/${post.user._id}`); toast.success('Link copied!') } }
        ].map((btn, i) => (
          <button key={i} onClick={btn.action} style={{
            display: 'flex', alignItems: 'center', gap: 5, padding: '7px 10px',
            borderRadius: 10, fontSize: 14, color: btn.active ? 'var(--pink)' : 'var(--muted)',
            transition: '.15s', background: 'none', border: 'none', cursor: 'pointer'
          }}>
            <span style={{ fontSize: 19 }}>{btn.icon}</span>
            {btn.count !== null && btn.count}
          </button>
        ))}
      </div>

      {/* Caption */}
      {post.caption && (
        <div style={{ padding: '4px 16px 14px', fontSize: 14, lineHeight: 1.6 }}>
          <strong style={{ marginRight: 6 }}>{post.user.name}</strong>{post.caption}
        </div>
      )}

      {/* Comments */}
      {showComments && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '12px 16px' }}>
          {(post.comments || []).map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <Avatar user={c.user} size={28} />
              <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                <strong style={{ marginRight: 6 }}>{c.user?.name}</strong>{c.text}
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{format(c.createdAt)}</div>
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border)' }}>
            <Avatar user={user} size={28} />
            <input
              value={comment}
              onChange={e => setComment(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addComment()}
              placeholder="Add a comment..."
              style={{
                flex: 1, background: 'var(--surface2)', border: '1px solid var(--border)',
                borderRadius: 20, padding: '8px 14px', fontSize: 13
              }}
            />
            <button onClick={addComment} disabled={submitting} style={{ color: 'var(--accent)', fontWeight: 600, fontSize: 13 }}>
              Post
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
