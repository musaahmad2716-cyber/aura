import { useEffect, useState } from 'react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'

export default function StoriesBar({ onAddStory }) {
  const { user } = useAuth()
  const [stories, setStories] = useState([])
  const [viewing, setViewing] = useState(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    api.get('/stories/feed').then(r => setStories(r.data)).catch(() => {})
  }, [])

  const viewStory = (story) => {
    setViewing(story)
    setProgress(0)
    api.post(`/stories/${story._id}/view`).catch(() => {})
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(interval); setViewing(null); return 0 }
        return p + 2
      })
    }, 100)
    return () => clearInterval(interval)
  }

  return (
    <>
      <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 16, scrollbarWidth: 'none' }}>
        {/* Add story */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <button onClick={onAddStory} style={{
            width: 58, height: 58, borderRadius: '50%',
            background: 'var(--surface2)', border: '1px solid var(--border)',
            fontSize: 22, color: 'var(--accent)', transition: '.15s'
          }}>+</button>
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>Your story</span>
        </div>

        {stories.map(s => (
          <div key={s._id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0, cursor: 'pointer' }}
            onClick={() => viewStory(s)}>
            <div style={{
              width: 58, height: 58, borderRadius: '50%', padding: 2,
              background: 'linear-gradient(135deg, var(--accent), var(--pink))'
            }}>
              <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'var(--bg)', padding: 2, overflow: 'hidden' }}>
                {s.image
                  ? <img src={s.image} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  : <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: s.user.color || 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                      {s.user.name?.[0]}
                    </div>
                }
              </div>
            </div>
            <span style={{ fontSize: 11, color: 'var(--muted)', maxWidth: 60, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {s.user.name.split(' ')[0]}
            </span>
          </div>
        ))}
      </div>

      {/* Story viewer overlay */}
      {viewing && (
        <div style={{
          position: 'fixed', inset: 0, background: '#000', zIndex: 200,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <button onClick={() => setViewing(null)} style={{
            position: 'absolute', top: 20, right: 20, color: '#fff', fontSize: 24, zIndex: 10
          }}>✕</button>
          <div style={{ maxWidth: 400, width: '100%', padding: 16 }}>
            {/* Progress bar */}
            <div style={{ height: 3, background: '#ffffff33', borderRadius: 2, marginBottom: 16, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${progress}%`, background: '#fff', borderRadius: 2, transition: 'width .1s linear' }} />
            </div>
            {/* User info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <Avatar user={viewing.user} size={38} />
              <div style={{ color: '#fff', fontWeight: 500 }}>{viewing.user.name}</div>
            </div>
            {/* Content */}
            <div style={{
              background: viewing.user.color + '22' || 'var(--surface2)',
              borderRadius: 20, overflow: 'hidden', minHeight: 300,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24
            }}>
              {viewing.image
                ? <img src={viewing.image} alt="" style={{ width: '100%', borderRadius: 12, objectFit: 'cover', maxHeight: 400 }} />
                : null
              }
              {viewing.text && <p style={{ color: '#fff', fontSize: 18, textAlign: 'center', lineHeight: 1.6 }}>{viewing.text}</p>}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
