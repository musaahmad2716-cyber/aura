import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'

export default function CreatePostModal({ onClose, onCreated }) {
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [addStory, setAddStory] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const submit = async () => {
    if (!caption.trim() && !file) return toast.error('Add a caption or image')
    setLoading(true)
    try {
      const fd = new FormData()
      if (caption) fd.append('caption', caption)
      if (file) fd.append('image', file)
      const res = await api.post('/posts', fd)
      if (addStory && file) {
        const sf = new FormData()
        sf.append('image', file)
        sf.append('text', caption || '')
        await api.post('/stories', sf)
      }
      toast.success('Posted!')
      onCreated?.(res.data)
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error posting')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">Create post</div>

        <label style={{
          display: 'block', border: '2px dashed var(--border)', borderRadius: 12,
          padding: 32, textAlign: 'center', cursor: 'pointer', marginBottom: 16, transition: '.2s'
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <input type="file" accept="image/*" hidden onChange={handleFile} />
          {preview
            ? <img src={preview} alt="preview" style={{ maxWidth: '100%', maxHeight: 260, borderRadius: 8, objectFit: 'cover', margin: '0 auto' }} />
            : <><div style={{ fontSize: 36, marginBottom: 8 }}>🖼️</div><div style={{ color: 'var(--muted)', fontSize: 14 }}>Click to upload a photo</div></>
          }
        </label>

        <textarea
          className="field"
          value={caption}
          onChange={e => setCaption(e.target.value)}
          placeholder="Write a caption..."
          style={{ width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', fontSize: 14, resize: 'vertical', minHeight: 80, marginBottom: 12 }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div className={`toggle ${addStory ? 'on' : ''}`} onClick={() => setAddStory(p => !p)}>
            <div className="toggle-thumb" />
          </div>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>Also add to story</span>
        </div>

        <button className="btn-primary" onClick={submit} disabled={loading}>
          {loading ? 'Sharing...' : 'Share post'}
        </button>
      </div>
    </div>
  )
}
