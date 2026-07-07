import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard, Users, Calendar, Video, HeartPulse, Brain,
  MessageSquare, Settings, Bell, Search, ChevronDown, LogOut,
  Activity, ShieldAlert, FileText
} from 'lucide-react';

const doctorNavItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/patients', label: 'Patients', icon: Users },
  { path: '/appointments', label: 'Appointments', icon: Calendar },
  { path: '/video-call', label: 'Video Call', icon: Video },
  { path: '/ai-analysis', label: 'AI Analysis', icon: Brain },

  { path: '/reports', label: 'Reports', icon: FileText },

  { path: '/messages', label: 'Messages', icon: MessageSquare },
  { path: '/settings', label: 'Settings', icon: Settings },
];

const patientNavItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/face-scan', label: 'AI Scan', icon: Brain },
   {
    path: '/book-appointment',
    label: 'Book Appointment',
    icon: Calendar,
  },

  { path: '/appointments', label: 'My Appointments', icon: Calendar },
  { path: '/health-metrics', label: 'Health Metrics', icon: HeartPulse },
  { path: '/video-call', label: 'Video Call', icon: Video },
  { path: '/my-reports', label: 'My Reports', icon: FileText }, 
  { path: '/messages', label: 'Messages', icon: MessageSquare },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, notifications, markNotificationRead } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);


  const unreadCount = notifications.filter(n => !n.read).length;

  const navItems =
  user?.role === "doctor"
    ? doctorNavItems
    : patientNavItems;

  return (
    <div className="h-screen w-screen grid grid-cols-[240px_1fr] grid-rows-[64px_1fr] overflow-hidden">
      {/* Sidebar */}
      <aside className="row-span-2 bg-white border-r border-[#E2E8F0] flex flex-col p-4">
        <div className="flex items-center gap-2 px-3 mb-6">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#06B6D4] to-[#0F766E] flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-[#1E293B]">AI Pulse</span>
        </div>

        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#F0F9FF] text-[#06B6D4]'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[#E2E8F0]">
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#EF4444] transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Top Bar */}
      <header className="bg-white border-b border-[#E2E8F0] flex items-center justify-between px-6 z-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="text"
           placeholder={
  user?.role === "doctor"
    ? "Search patients..."
    : "Search appointments..."
}
            className="w-80 h-8 pl-9 pr-4 bg-[#F1F5F9] rounded-2xl text-sm text-[#1E293B] placeholder-[#94A3B8] outline-none focus:ring-2 focus:ring-[#06B6D4] transition-shadow"
          />
        </div>

        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-[#F8FAFC] transition-colors"
            >
              <Bell className="w-5 h-5 text-[#64748B]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#F97316] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-[#E2E8F0] z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#1E293B]">Notifications</span>
                    <span className="text-xs text-[#64748B]">{unreadCount} unread</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map(notif => (
                      <button
                        key={notif.id}
                        onClick={() => markNotificationRead(notif.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-[#F8FAFC] transition-colors border-b border-[#F1F5F9] last:border-0 ${!notif.read ? 'bg-[#F0F9FF]' : ''}`}
                      >
                        <div className="flex items-start gap-2">
                          {notif.type === 'warning' && <ShieldAlert className="w-4 h-4 text-[#F97316] mt-0.5 shrink-0" />}
                          {notif.type === 'success' && <Activity className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" />}
                          {notif.type === 'info' && <Bell className="w-4 h-4 text-[#06B6D4] mt-0.5 shrink-0" />}
                          <div>
                            <p className={`text-xs font-semibold ${!notif.read ? 'text-[#1E293B]' : 'text-[#64748B]'}`}>{notif.title}</p>
                            <p className="text-[11px] text-[#94A3B8] mt-0.5 line-clamp-2">{notif.message}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 hover:bg-[#F8FAFC] rounded-lg px-2 py-1.5 transition-colors"
            >
             {user?.avatar ? (
  <img
     src={
  localStorage.getItem(
  `profileImage_${user?.email}`
) ||
  user?.avatar ||
  "/images/default-avatar.png"
}
    alt=""
    className="w-8 h-8 rounded-full"
  />
) : (
  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
    👤
  </div>
)}
              <span className="text-sm font-semibold text-[#1E293B]">{user?.name || 'Guest'}</span>
              <ChevronDown className="w-4 h-4 text-[#94A3B8]" />
            </button>

            {showProfile && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowProfile(false)} />
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-[#E2E8F0] z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E2E8F0]">
                    <p className="text-sm font-semibold text-[#1E293B]">{user?.name}</p>
                    <p className="text-xs text-[#64748B]">{user?.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 bg-[#F0F9FF] text-[#06B6D4] text-[10px] font-bold rounded-full uppercase">
                      {user?.role}
                    </span>
                  </div>
                  <button
                    onClick={() => { navigate('/settings'); setShowProfile(false); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-[#64748B] hover:bg-[#F8FAFC] transition-colors flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </button>
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2.5 text-sm text-[#EF4444] hover:bg-[#FEF2F2] transition-colors flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="bg-[#F8FAFC] overflow-auto">
        {children}
      </main>
    </div>
  );
}
