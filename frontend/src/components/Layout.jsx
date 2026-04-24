import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import CreatePostModal from './CreatePostModal'
import RightPanel from './RightPanel'

export default function Layout() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showCreate, setShowCreate] = useState(false)

  const nav = (path) => navigate(path)
  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <div className="layout">
      {/* Sidebar */}
      <nav className="sidebar">
        <div className="logo"><span>Aura</span></div>

        <div className={`nav-item ${isActive('/') ? 'active' : ''}`} onClick={() => nav('/')}>
          <span className="nav-icon">🏠</span> Home
        </div>
        <div className={`nav-item ${isActive('/explore') ? 'active' : ''}`} onClick={() => nav('/explore')}>
          <span className="nav-icon">🔍</span> Explore
        </div>
        <div className={`nav-item ${isActive('/search') ? 'active' : ''}`} onClick={() => nav('/search')}>
          <span className="nav-icon">👥</span> Search
        </div>
        <div className="nav-item" onClick={() => setShowCreate(true)}>
          <span className="nav-icon">✨</span> Create
        </div>
        <div className={`nav-item ${isActive('/chat') ? 'active' : ''}`} onClick={() => nav('/chat')}>
          <span className="nav-icon">💬</span> Messages
        </div>
        <div className={`nav-item ${isActive('/notifications') ? 'active' : ''}`} onClick={() => nav('/notifications')}>
          <span className="nav-icon">🔔</span> Notifications
        </div>
        <div className={`nav-item ${isActive('/settings') ? 'active' : ''}`} onClick={() => nav('/settings')}>
          <span className="nav-icon">⚙️</span> Settings
        </div>

        <div className="sidebar-bottom">
          <div className="user-chip" onClick={() => nav(`/profile/${user._id}`)}>
            <Avatar user={user} size={36} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{user.name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>@{user.username}</div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ borderRight: '1px solid var(--border)', minHeight: '100vh', overflowY: 'auto' }}>
        <Outlet context={{ openCreate: () => setShowCreate(true) }} />
      </main>

      {/* Right panel */}
      <RightPanel />

      {showCreate && <CreatePostModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
