'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/auth.store';
import { cn, initials, avatarColor } from '../../lib/utils';
import api from '../../lib/api';
import {
  LayoutDashboard, Users, FileText, FilePlus, CalendarCheck,
  Tags, BookOpen, FileCode, Building2, Shield, ScrollText,
  Settings, LogOut,
} from 'lucide-react';

const NAV = [
  { label: 'Main', items: [
    { to: '/',                icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/candidates',      icon: Users,           label: 'Candidates' },
    { to: '/offers',          icon: FileText,        label: 'Offers' },
    { to: '/offers/new',      icon: FilePlus,        label: 'Create New Offer' },
    { to: '/onboarding',      icon: CalendarCheck,   label: 'Upcoming Onboarding' },
  ]},
  { label: 'HR Management', items: [
    { to: '/designations',     icon: Tags,      label: 'Role & Compensation' },
    { to: '/hr-policies',      icon: BookOpen,  label: 'HR Policies' },
    { to: '/company-settings', icon: Building2, label: 'Company Settings', roles: ['admin'] },
  ]},
  { label: 'Administration', items: [
    { to: '/users',            icon: Shield,     label: 'Users & Permissions', roles: ['admin'] },
    { to: '/audit-logs',       icon: ScrollText, label: 'Audit Logs',          roles: ['admin'] },
    { to: '/system-settings',  icon: Settings,   label: 'System Settings',     roles: ['admin'] },
  ]},
];

export default function Sidebar() {
  const { user } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    useAuthStore.getState().logout();
    router.push('/login');
  };

  const isActive = (to) => to === '/' ? pathname === '/' : pathname.startsWith(to);

  return (
    <aside
      className="fixed left-0 top-0 h-full flex flex-col bg-gray-900 text-gray-300 overflow-y-auto scrollbar-thin z-20"
      style={{ width: 'var(--sidebar-w)' }}
    >
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm text-white bg-gradient-to-br from-brand-orange to-brand-red flex-shrink-0">
            ST
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-white font-display tracking-tight truncate">SabariyaTech</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-widest font-medium">OLM Platform</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-5">
        {NAV.map(section => (
          <div key={section.label}>
            <div className="px-2 mb-2 text-[9.5px] font-semibold uppercase tracking-widest text-gray-600">
              {section.label}
            </div>
            <div className="space-y-0.5">
              {section.items.map(item => {
                if (item.roles && !item.roles.includes(user?.role)) return null;
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    href={item.to}
                    className={cn(
                      'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all group',
                      active
                        ? 'bg-brand-blue text-white'
                        : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    )}
                  >
                    <div className={cn(
                      'w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors',
                      active ? 'bg-white/15' : 'group-hover:bg-white/5'
                    )}>
                      <item.icon size={15} />
                    </div>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-3 pb-4 pt-2 border-t border-white/5">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer hover:bg-white/5 group">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
            style={{ backgroundColor: avatarColor(user?.name || '') }}
          >
            {initials(user?.name || '')}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-semibold text-gray-200 truncate">{user?.name}</div>
            <div className="text-[10.5px] text-gray-500 capitalize">{user?.role}</div>
          </div>
          <button
            onClick={handleLogout}
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-all"
            title="Logout"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
}
