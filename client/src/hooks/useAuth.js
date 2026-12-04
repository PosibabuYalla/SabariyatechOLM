'use client';
import { useAuthStore } from '../store/auth.store';
import api from '../lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export function useAuth() {
  const { user, accessToken, setAuth, logout: storeLogout } = useAuthStore();
  const router = useRouter();

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAuth(data.data.user, data.data.accessToken);
    router.push('/');
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    storeLogout();
    router.push('/login');
  };

  return { user, accessToken, isLoggedIn: !!user, login, logout };
}
