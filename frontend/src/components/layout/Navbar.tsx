import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { Home, Dumbbell, Salad, TrendingUp, Heart, LogOut, User, Leaf } from 'lucide-react'

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/workouts', icon: Dumbbell, label: 'Workouts' },
  { path: '/nutrition', icon: Salad, label: 'Nutrition' },
  { path: '/progress', icon: TrendingUp, label: 'Progress' },
  { path: '/health', icon: Heart, label: 'Health' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-30 flex items-center justify-between px-6 py-3 border-b" 
         style={{ background: 'rgba(10,15,13,0.95)', backdropFilter: 'blur(10px)', borderColor: 'var(--border)' }}>
      
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 font-bold text-lg" style={{ color: 'var(--accent-bright)' }}>
        <Leaf size={22} />
        <span>ArogyaMitra</span>
      </Link>

      {/* Nav Links */}
      <div className="hidden md:flex items-center gap-1">
        {navItems.map(({ path, icon: Icon, label }) => (
          <Link
            key={path}
            to={path}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              color: pathname === path ? 'var(--accent-bright)' : 'var(--text-secondary)',
              background: pathname === path ? 'rgba(16,185,129,0.1)' : 'transparent',
            }}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </div>

      {/* User Menu */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <User size={14} />
          <span>{user?.full_name?.split(' ')[0]}</span>
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--accent)' }}>
            🔥 {user?.streak_points}
          </span>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-1 text-sm px-3 py-2 rounded-lg transition-all hover:bg-red-950"
                style={{ color: '#ef4444' }}>
          <LogOut size={14} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>

      {/* Mobile nav */}
      <div className="flex md:hidden items-center gap-1">
        {navItems.map(({ path, icon: Icon }) => (
          <Link key={path} to={path} className="p-2 rounded-lg"
                style={{ color: pathname === path ? 'var(--accent)' : 'var(--text-muted)' }}>
            <Icon size={18} />
          </Link>
        ))}
      </div>
    </nav>
  )
}
