export default function Avatar({ user, size = 36, fontSize }) {
  const fs = fontSize || Math.round(size * 0.38)
  if (!user) return (
    <div className="avatar-ph" style={{ width: size, height: size, fontSize: fs, background: '#555' }}>?</div>
  )
  if (user.avatar) return (
    <img src={user.avatar} alt={user.name} className="avatar" style={{ width: size, height: size }} />
  )
  return (
    <div className="avatar-ph" style={{ width: size, height: size, fontSize: fs, background: user.color || '#7c5cfc' }}>
      {user.name?.[0]?.toUpperCase()}
    </div>
  )
}
