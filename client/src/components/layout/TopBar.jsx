'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Bell, Plus } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { initials, avatarColor } from '../../lib/utils';

export default function TopBar() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [q, setQ] = useState('');

  const handleSearch = e => {
    e.preventDefault();
    if (q.trim()) router.push(`/offers?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header
      className="fixed top-0 right-0 bg-white border-b border-gray-200 flex items-center px-6 gap-4 z-10"
      style={{
        left: 'var(--sidebar-w)',
        height: 'var(--header-h)',
      }}
    >
      <div className="flex-1 min-w-0" />

      {/* Search */}
      <form onSubmit={handleSearch} className="hidden sm:block relative w-56">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search offers, candidates…"
          className="w-full h-9 pl-8 pr-3 text-[13px] border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-1 focus:ring-brand-blue placeholder-gray-400"
        />
      </form>

      {/* Notifications */}
      <button className="relative w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 transition-colors">
        <Bell size={15} />
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-orange rounded-full" />
      </button>

      {/* New Offer */}
      <button
        onClick={() => router.push('/offers/new')}
        className="hidden sm:flex items-center gap-1.5 h-9 px-4 bg-brand-orange text-white text-[13px] font-semibold rounded-lg hover:opacity-90 transition-opacity"
      >
        <Plus size={14} />
        New Offer
      </button>

      {/* Avatar */}
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-[13px] cursor-pointer flex-shrink-0"
        style={{ backgroundColor: avatarColor(user?.name || '') }}
        title={user?.name}
      >
        {initials(user?.name || '')}
      </div>
    </header>
  );
}
