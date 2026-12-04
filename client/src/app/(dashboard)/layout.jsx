'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/auth.store';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';

export default function DashboardLayout({ children }) {
  const { user } = useAuthStore();
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);

  // Wait for Zustand to hydrate from localStorage before checking auth
  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated && !user) {
      router.replace('/login');
    }
  }, [hydrated, user, router]);

  if (!hydrated || !user) return null;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div
        className="flex-1 flex flex-col min-w-0"
        style={{ marginLeft: 'var(--sidebar-w)' }}
      >
        <TopBar />
        <main
          className="flex-1 overflow-y-auto"
          style={{ paddingTop: 'var(--header-h)' }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
