import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  Users,
  BarChart3,
  Bell,
  LogOut,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';
import api from '../services/api';
import Logo from './Logo';
import Avatar from './Avatar';

const NAV_BY_ROLE = {
  user: [
    { to: '/user', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/user/new', label: 'New Complaint', icon: PlusCircle },
    { to: '/user/complaints', label: 'My Complaints', icon: ListChecks },
  ],
  technician: [
    { to: '/technician', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/technician/complaints', label: 'Assigned Tasks', icon: Wrench },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/complaints', label: 'All Complaints', icon: ListChecks },
    { to: '/admin/users', label: 'Users & Technicians', icon: Users },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ],
};

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showPanel, setShowPanel] = useState(false);

  const navItems = NAV_BY_ROLE[user.role] || [];

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await api.get('/notifications');
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      } catch (err) {
        console.error('Failed to load notifications', err);
      }
    };
    fetchNotifications();

    const socket = getSocket();
    if (socket) {
      const handler = (payload) => {
        setNotifications((prev) => [payload, ...prev].slice(0, 100));
        setUnreadCount((prev) => prev + 1);
      };
      socket.on('notification:new', handler);
      return () => socket.off('notification:new', handler);
    }
  }, []);

  const markAllRead = async () => {
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await api.put('/notifications/read-all');
    } catch (err) {
      console.error('Failed to mark notifications read', err);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-paper">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-ink-950 text-white flex flex-col">
        <div className="px-6 py-6 border-b border-white/10 flex items-center gap-2.5">
          <Logo size={30} />
          <div>
            <div className="font-display font-extrabold text-lg tracking-tight leading-none">
              UpKeep
            </div>
            <div className="text-[11px] text-white/40 font-mono mt-1 capitalize">
              {user.role} console
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/55 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-signal-amber" />
                  )}
                  <Icon size={17} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-white/10">
          <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
            <Avatar name={user.name} size={32} />
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{user.name}</div>
              <div className="text-xs text-white/40 truncate">{user.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 w-full rounded-lg text-sm text-white/55 hover:text-white hover:bg-white/5 transition-colors"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 border-b border-ink-950/10 bg-white/80 backdrop-blur-sm flex items-center justify-end px-6 relative sticky top-0 z-10">
          <button
            onClick={() => setShowPanel((s) => !s)}
            className="relative p-2 rounded-lg hover:bg-ink-950/5 transition-colors"
          >
            <Bell size={19} className="text-ink-800" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-signal-rose text-white text-[10px] font-mono rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showPanel && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowPanel(false)} />
              <div className="absolute top-14 right-6 w-96 max-h-[28rem] overflow-y-auto card z-20 fade-in">
                <div className="flex items-center justify-between px-4 py-3 border-b border-ink-950/5 sticky top-0 bg-white rounded-t-xl">
                  <span className="font-display font-semibold text-sm">Notifications</span>
                  <button
                    onClick={markAllRead}
                    className="text-xs text-signal-amber font-medium hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-sm text-ink-500">
                    <Bell size={22} className="mx-auto mb-2 text-ink-950/15" />
                    Nothing here yet. New updates will show up in real time.
                  </div>
                ) : (
                  notifications.map((n, i) => (
                    <div
                      key={n._id || i}
                      className={`px-4 py-3 text-sm border-b border-ink-950/5 last:border-0 last:rounded-b-xl ${
                        !n.read ? 'bg-signal-amber/5' : ''
                      }`}
                    >
                      <p className="text-ink-900">{n.message}</p>
                      <p className="text-xs text-ink-500 font-mono mt-1">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </header>

        <main className="flex-1 overflow-y-auto p-8 fade-in">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
