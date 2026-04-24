import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format } from 'timeago.js'
import api from '../utils/api'
import { getSocket } from '../utils/socket'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import toast from 'react-hot-toast'

export default function ChatPage() {
  const { user } = useAuth()
  const { convId } = useParams()
  const navigate = useNavigate()
  const [convs, setConvs] = useState([])
  const [activeConv, setActiveConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [typing, setTyping] = useState(false)
  const [otherTyping, setOtherTyping] = useState(false)
  const [showGroupModal, setShowGroupModal] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [groupMembers, setGroupMembers] = useState([])
  const [searchUsers, setSearchUsers] = useState([])
  const [memberSearch, setMemberSearch] = useState('')
  const messagesEndRef = useRef(null)
  const typingTimeout = useRef(null)

  useEffect(() => {
    api.get('/chat/conversations').then(r => setConvs(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    if (convId && convs.length) {
      const c = convs.find(c => c._id === convId)
      if (c) openConv(c)
    }
  }, [convId, convs])

  useEffect(() => {
    const socket = getSocket()
    socket.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg])
    })
    socket.on('user_typing', () => setOtherTyping(true))
    socket.on('user_stop_typing', () => setOtherTyping(false))
    return () => {
      socket.off('receive_message')
      socket.off('user_typing')
      socket.off('user_stop_typing')
    }
  }, [])

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const openConv = async (conv) => {
    setActiveConv(conv)
    navigate(`/chat/${conv._id}`, { replace: true })
    getSocket().emit('join_conversation', conv._id)
    try {
      const res = await api.get(`/chat/conversations/${conv._id}/messages`)
      setMessages(res.data)
    } catch { toast.error('Error loading messages') }
  }

  const sendMsg = async () => {
    if (!text.trim() && !imageFile) return
    const socket = getSocket()
    socket.emit('stop_typing', { conversationId: activeConv._id, userId: user._id })
    try {
      const fd = new FormData()
      if (text.trim()) fd.append('text', text.trim())
      if (imageFile) fd.append('image', imageFile)
      const res = await api.post(`/chat/conversations/${activeConv._id}/messages`, fd)
      setMessages(prev => [...prev, res.data])
      socket.emit('send_message', { conversationId: activeConv._id, message: res.data })
      setText('')
      setImageFile(null)
      // Update conv list
      setConvs(prev => prev.map(c => c._id === activeConv._id ? { ...c, lastMessage: res.data } : c))
    } catch { toast.error('Error sending') }
  }

  const handleTyping = (val) => {
    setText(val)
    if (!activeConv) return
    const socket = getSocket()
    if (!typing) {
      setTyping(true)
      socket.emit('typing', { conversationId: activeConv._id, userId: user._id })
    }
    clearTimeout(typingTimeout.current)
    typingTimeout.current = setTimeout(() => {
      setTyping(false)
      socket.emit('stop_typing', { conversationId: activeConv._id, userId: user._id })
    }, 1500)
  }

  const searchForMembers = async (q) => {
    setMemberSearch(q)
    if (!q.trim()) { setSearchUsers([]); return }
    const res = await api.get(`/users/search?q=${q}`)
    setSearchUsers(res.data)
  }

  const createGroup = async () => {
    if (!groupName.trim() || groupMembers.length < 1) return toast.error('Add a name and at least 1 member')
    try {
      const res = await api.post('/chat/conversations/group', { name: groupName, members: groupMembers.map(m => m._id) })
      setConvs(prev => [res.data, ...prev])
      setShowGroupModal(false)
      openConv(res.data)
      toast.success('Group created!')
    } catch { toast.error('Error creating group') }
  }

  const getConvName = (conv) => {
    if (conv.isGroup) return conv.groupName
    const other = conv.participants?.find(p => p._id !== user._id)
    return other?.name || 'Unknown'
  }

  const getConvUser = (conv) => {
    if (conv.isGroup) return null
    return conv.participants?.find(p => p._id !== user._id)
  }

  const getPreview = (conv) => {
    const msg = conv.lastMessage
    if (!msg) return 'Say hello!'
    const mine = msg.sender === user._id || msg.sender?._id === user._id
    return `${mine ? 'You: ' : ''}${msg.text || (msg.image ? '📷 Photo' : '')}`
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', height: '100vh' }}>
      {/* Conversations list */}
      <div style={{ borderRight: '1px solid var(--border)', overflowY: 'auto' }}>
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>Messages</span>
          <button onClick={() => setShowGroupModal(true)}
            style={{ fontSize: 20, color: 'var(--accent)', width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="New group chat">
            👥
          </button>
        </div>

        {convs.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)', fontSize: 14 }}>
            Follow people and start chatting!
          </div>
        )}

        {convs.map(conv => {
          const convUser = getConvUser(conv)
          return (
            <div key={conv._id}
              onClick={() => openConv(conv)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '14px 20px', cursor: 'pointer', transition: '.15s',
                borderBottom: '1px solid var(--border)33',
                background: activeConv?._id === conv._id ? 'var(--surface2)' : 'none',
                borderRight: activeConv?._id === conv._id ? '2px solid var(--accent)' : '2px solid transparent'
              }}
              onMouseEnter={e => { if (activeConv?._id !== conv._id) e.currentTarget.style.background = 'var(--surface)' }}
              onMouseLeave={e => { if (activeConv?._id !== conv._id) e.currentTarget.style.background = 'none' }}
            >
              <div style={{ position: 'relative' }}>
                {conv.isGroup
                  ? <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👥</div>
                  : <><Avatar user={convUser} size={42} /><div className="online-dot" /></>
                }
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{getConvName(conv)}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {getPreview(conv).substring(0, 40)}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Chat window */}
      {activeConv ? (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
          {/* Chat header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ position: 'relative' }}>
              {activeConv.isGroup
                ? <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👥</div>
                : <><Avatar user={getConvUser(activeConv)} size={40} /><div className="online-dot" /></>
              }
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{getConvName(activeConv)}</div>
              <div style={{ fontSize: 12, color: 'var(--green)' }}>
                {otherTyping ? 'typing...' : 'Active now'}
              </div>
            </div>
            {!activeConv.isGroup && (
              <button className="btn-outline" style={{ padding: '7px 14px', fontSize: 13 }}
                onClick={() => navigate(`/profile/${getConvUser(activeConv)?._id}`)}>
                Profile
              </button>
            )}
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {messages.map((msg, i) => {
              const mine = msg.sender?._id === user._id || msg.sender === user._id
              const sender = activeConv.participants?.find(p => p._id === (msg.sender?._id || msg.sender))
              return (
                <div key={msg._id || i} style={{ display: 'flex', gap: 10, maxWidth: '75%', flexDirection: mine ? 'row-reverse' : 'row', alignSelf: mine ? 'flex-end' : 'flex-start' }}>
                  {!mine && <Avatar user={sender} size={30} />}
                  <div>
                    {msg.image && <img src={msg.image} alt="" style={{ maxWidth: 240, borderRadius: 12, marginBottom: 4 }} />}
                    {msg.text && (
                      <div style={{
                        padding: '10px 14px', borderRadius: 16,
                        background: mine ? 'linear-gradient(135deg, var(--accent), var(--accent2))' : 'var(--surface2)',
                        borderBottomRightRadius: mine ? 4 : 16,
                        borderBottomLeftRadius: mine ? 16 : 4,
                        fontSize: 14, lineHeight: 1.5, color: mine ? '#fff' : 'var(--text)'
                      }}>
                        {msg.text}
                      </div>
                    )}
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, textAlign: mine ? 'right' : 'left' }}>
                      {msg.createdAt ? format(msg.createdAt) : 'now'}
                    </div>
                  </div>
                </div>
              )
            })}
            {otherTyping && (
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', color: 'var(--muted)', fontSize: 13 }}>
                <div style={{ display: 'flex', gap: 3 }}>
                  {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--muted)', animation: `bounce .8s ${i*0.15}s infinite` }} />)}
                </div>
                typing...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'center' }}>
            <label style={{ color: 'var(--muted)', fontSize: 20, cursor: 'pointer' }}>
              📎
              <input type="file" accept="image/*" hidden onChange={e => setImageFile(e.target.files[0])} />
            </label>
            {imageFile && (
              <div style={{ position: 'relative' }}>
                <img src={URL.createObjectURL(imageFile)} alt="" style={{ height: 40, borderRadius: 6 }} />
                <button onClick={() => setImageFile(null)} style={{ position: 'absolute', top: -4, right: -4, background: 'var(--pink)', borderRadius: '50%', width: 16, height: 16, fontSize: 10, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
              </div>
            )}
            <input
              value={text}
              onChange={e => handleTyping(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMsg()}
              placeholder={`Message ${getConvName(activeConv)}...`}
              style={{
                flex: 1, background: 'var(--surface2)', border: '1px solid var(--border)',
                borderRadius: 24, padding: '11px 18px', fontSize: 14
              }}
            />
            <button onClick={sendMsg} style={{
              width: 42, height: 42, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 18, flexShrink: 0
            }}>↑</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--muted)', gap: 12 }}>
          <div style={{ fontSize: 48 }}>💬</div>
          <div style={{ fontSize: 15 }}>Select a conversation</div>
        </div>
      )}

      {/* Create group modal */}
      {showGroupModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowGroupModal(false)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setShowGroupModal(false)}>✕</button>
            <div className="modal-title">New group chat</div>
            <div className="field">
              <label>Group name</label>
              <input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="e.g. Design Team" />
            </div>
            <div className="field">
              <label>Add members</label>
              <input value={memberSearch} onChange={e => searchForMembers(e.target.value)} placeholder="Search by username..." />
            </div>
            {searchUsers.map(u => (
              <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0' }}>
                <Avatar user={u} size={32} />
                <div style={{ flex: 1, fontSize: 14 }}>{u.name}</div>
                <button
                  onClick={() => {
                    if (groupMembers.find(m => m._id === u._id)) setGroupMembers(p => p.filter(m => m._id !== u._id))
                    else setGroupMembers(p => [...p, u])
                  }}
                  style={{ fontSize: 13, color: groupMembers.find(m => m._id === u._id) ? 'var(--pink)' : 'var(--accent)', fontWeight: 600 }}
                >
                  {groupMembers.find(m => m._id === u._id) ? 'Remove' : 'Add'}
                </button>
              </div>
            ))}
            {groupMembers.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '12px 0' }}>
                {groupMembers.map(m => (
                  <div key={m._id} style={{ background: 'var(--accent)22', border: '1px solid var(--accent)44', borderRadius: 20, padding: '4px 12px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {m.name}
                    <button onClick={() => setGroupMembers(p => p.filter(x => x._id !== m._id))} style={{ color: 'var(--muted)', fontSize: 12 }}>✕</button>
                  </div>
                ))}
              </div>
            )}
            <button className="btn-primary" onClick={createGroup} style={{ marginTop: 8 }}>Create group</button>
          </div>
        </div>
      )}

      <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }`}</style>
    </div>
  )
}
