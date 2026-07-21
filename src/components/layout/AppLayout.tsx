import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  BedDouble,
  CalendarDays,
  LogIn,
  MoonStar,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/guests', label: 'Guests', icon: Users },
  { to: '/rooms', label: 'Rooms', icon: BedDouble },
  { to: '/reservations', label: 'Reservations', icon: CalendarDays },
  { to: '/check-in', label: 'Check In', icon: LogIn },
  { to: '/stays', label: 'Stay', icon: MoonStar },
  { to: '/invoices', label: 'Invoices', icon: FileText },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/housekeeping', label: 'Housekeeping', icon: Sparkles },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">E</div>
          <div>
            <p className="brand-name">Edarah AI</p>
            <p className="brand-sub">Front Office</p>
          </div>
        </div>

        <nav className="side-nav">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-link${isActive ? ' active' : ''}`
              }
            >
              <item.icon size={18} strokeWidth={1.8} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="user-name">{user?.fullName}</p>
              <p className="user-role">{user?.role?.replace('_', ' ')}</p>
            </div>
          </div>
          <button
            className="icon-btn"
            type="button"
            title="Sign out"
            onClick={() => {
              logout()
              navigate('/login')
            }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <Outlet />
      </main>
    </div>
  )
}
