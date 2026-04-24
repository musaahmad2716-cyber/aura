import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { userId } = useParams()
  const { user: me, updateUser } = useAuth()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [saving, setSaving] = useState(false)

  const isMe = userId === me._id

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get(`/users/${userId}`),
      api.get(`/users/${userId}/posts`)
    ]).then(([uRes, pRes]) => {
      setUser(uRes.data)
      setPosts(pRes.data)
      setIsFollowing(uRes.data.followers?.some(f => (f._id || f) === me._id))
    }).catch(() => toast.error('User not found'))
      .finally(() => setLoading(false))
  }, [userId])

  const toggleFollow = async () => {
    try {
      const res = await api.post(`/users/${userId}/follow`)
      setIsFollowing(res.data.following)
      setUser(u => ({
        ...u,
        followers: res.data.following
          ? [...(u.followers || []), { _id: me._id, name: me.name, username: me.username }]
          : (u.followers || []).filter(f => (f._id || f) !== me._id)
      }))
      toast.success(res.data.following ? 'Following!' : 'Unfollowed')
    } catch { toast.error('Error') }
  }

  const openEdit = () => {
    setEditForm({ name: me.name, username: me.username, bio: me.bio || '', isPrivate: me.isPrivate })
    setAvatarFile(null)
    setAvatarPreview(null)
    setEditOpen(true)
  }

  const handleAvatarFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setAvatarFile(f)
    setAvatarPreview(URL.createObjectURL(f))
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(editForm).forEach(([k, v]) => fd.append(k, v))
      if (avatarFile) fd.append('avatar', avatarFile)
      const res = await api.put('/users/profile', fd)
      updateUser(res.data)
      setUser(res.data)
      setEditOpen(false)
      toast.success('Profile saved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving')
    } finally { setSaving(false) }
  }

  const openChat = async () => {
    try {
      const res = await api.post('/chat/conversations', { userId })
      navigate(`/chat/${res.data._id}`)
    } catch { toast.error('Error') }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" /></div>
  if (!user) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>User not found</div>

  const isPrivateLocked = user.isPrivate && !isMe && !isFollowing

  return (
    <div>
      {/* Profile header */}
      <div style={{ padding: '32px 24px 24px', textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'inline-block', marginBottom: 14 }}>
          <Avatar user={user} size={90} />
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, marginBottom: 4 }}>{user.name}</div>
        <div style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 12 }}>@{user.username} {user.isPrivate ? '🔒' : ''}</div>
        {user.bio && <div style={{ fontSize: 14, lineHeight: 1.6, maxWidth: 360, margin: '0 auto 18px', color: 'var(--text)' }}>{user.bio}</div>}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginBottom: 20 }}>
          {[
            { label: 'Posts', value: posts.length },
            { label: 'Followers', value: user.followers?.length || 0 },
            { label: 'Following', value: user.following?.length || 0 }
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          {isMe ? (
            <button className="btn-outline" onClick={openEdit}>Edit profile</button>
          ) : (
            <>
              <button className={isFollowing ? 'btn-outline' : 'btn-follow'} onClick={toggleFollow}>
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button className="btn-outline" onClick={openChat}>Message</button>
            </>
          )}
        </div>

        {isPrivateLocked && (
          <div style={{ marginTop: 20, color: 'var(--muted)', fontSize: 14 }}>🔒 This account is private. Follow to see their posts.</div>
        )}
      </div>

      {/* Posts grid */}
      {!isPrivateLocked && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 3, padding: 3 }}>
          {posts.map(p => (
            <div key={p._id} style={{ aspectRatio: '1', overflow: 'hidden', cursor: 'pointer', borderRadius: 6, background: 'var(--surface2)' }}>
              {p.image
                ? <img src={p.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, background: user.color + '22' }}>
                    {p.caption?.[0] || '✨'}
                  </div>
              }
            </div>
          ))}
          {posts.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: 'var(--muted)' }}>No posts yet</div>
          )}
        </div>
      )}

      {/* Edit profile modal */}
      {editOpen && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditOpen(false)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setEditOpen(false)}>✕</button>
            <div className="modal-title">Edit profile</div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => document.getElementById('av-file').click()}>
                {avatarPreview
                  ? <img src={avatarPreview} alt="" className="avatar" style={{ width: 64, height: 64 }} />
                  : <Avatar user={me} size={64} />
                }
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#00000055', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '.15s' }}
                  onMouseEnter={e => e.currentTarget.style.opacity = 1}
                  onMouseLeave={e => e.currentTarget.style.opacity = 0}
                >
                  <span style={{ color: '#fff', fontSize: 18 }}>📷</span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6 }}>{me.name}</div>
                <button onClick={() => document.getElementById('av-file').click()}
                  style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 500, padding: '6px 14px', border: '1px solid var(--accent)44', borderRadius: 20 }}>
                  Change photo
                </button>
              </div>
              <input type="file" id="av-file" accept="image/*" hidden onChange={handleAvatarFile} />
            </div>

            {[
              { label: 'Full name', key: 'name', type: 'text' },
              { label: 'Username', key: 'username', type: 'text' },
            ].map(f => (
              <div className="field" key={f.key}>
                <label>{f.label}</label>
                <input type={f.type} value={editForm[f.key] || ''} onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))} />
              </div>
            ))}
            <div className="field">
              <label>Bio</label>
              <textarea value={editForm.bio || ''} onChange={e => setEditForm(p => ({ ...p, bio: e.target.value }))} placeholder="Tell your story..." />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div className={`toggle ${editForm.isPrivate ? 'on' : ''}`} onClick={() => setEditForm(p => ({ ...p, isPrivate: !p.isPrivate }))}>
                <div className="toggle-thumb" />
              </div>
              <span style={{ fontSize: 14 }}>Private account</span>
            </div>
            <button className="btn-primary" onClick={saveProfile} disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
