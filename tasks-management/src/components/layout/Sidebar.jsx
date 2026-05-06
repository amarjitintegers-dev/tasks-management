import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { getInitials } from '../../utils/helpers'

const NAV_MAIN = [
  { path: '/dashboard',  label: 'Dashboard',    icon: 'fa-solid fa-gauge-high' },
  { path: '/my-tasks',   label: 'My Tasks',     icon: 'fa-solid fa-user-check', badge: true },
  { path: '/tasks',      label: 'All Tasks',    icon: 'fa-solid fa-list-check' },
  { path: '/by-member',  label: 'By Member',    icon: 'fa-solid fa-users' },
  { path: '/by-week',    label: 'By Week',      icon: 'fa-solid fa-calendar-week' },
  { path: '/leads',      label: 'Lead Tracker', icon: 'fa-solid fa-filter' },
  { path: '/kpi',        label: 'KPI Tracker',  icon: 'fa-solid fa-bullseye' },
]

const NAV_MGMT = [
  { path: '/members',  label: 'Members',      icon: 'fa-solid fa-user-group',      permission: 'users' },
  { path: '/activity', label: 'Activity Log', icon: 'fa-solid fa-clock-rotate-left', permission: 'view-activity' },
]

export default function Sidebar({ onProfile, inProgressCount = 0 }) {
  const { currentUser, logout, can } = useApp()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">In</div>
        <div>
          <div className="logo-text">Integers</div>
          <div className="logo-sub">Task Management</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main</div>

        {NAV_MAIN.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon"><i className={item.icon} /></span>
            <span>{item.label}</span>
            {item.badge && inProgressCount > 0 && (
              <span className="nav-badge">{inProgressCount}</span>
            )}
          </NavLink>
        ))}

        {/* Management section — only if user has at least one management permission */}
        {NAV_MGMT.some(item => can(item.permission)) && (
          <>
            <div className="nav-section-label" style={{ marginTop: 8 }}>Management</div>
            {NAV_MGMT.filter(item => can(item.permission)).map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon"><i className={item.icon} /></span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="user-avatar" style={{ width: 34, height: 34, fontSize: 12, flexShrink: 0 }}>
          {getInitials(currentUser?.name ?? '')}
        </div>
        <div className="sidebar-footer-info">
          <div className="sidebar-user-name">{currentUser?.name}</div>
          <div className="sidebar-user-role">{currentUser?.role}</div>
        </div>
        <button className="signout-btn" title="Edit Profile" onClick={onProfile}>
          <i className="fa-solid fa-user-pen" />
        </button>
        <button className="signout-btn" title="Sign out" onClick={handleLogout}>
          <i className="fa-solid fa-right-from-bracket" />
        </button>
      </div>
    </aside>
  )
}
