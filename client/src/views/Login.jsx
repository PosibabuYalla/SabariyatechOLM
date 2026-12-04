'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuthStore } from '../store/auth.store';
import api from '../lib/api';
import Button from '../components/shared/Button';
import Input from '../components/shared/Input';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function Login() {
  const { user, setAuth } = useAuthStore();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setHydrated(true); }, []);
  useEffect(() => { if (hydrated && user) router.replace('/'); }, [hydrated, user, router]);

  if (!hydrated || user) return null;

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      setAuth(data.data.user, data.data.accessToken);
      router.push('/');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-brand-orange/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-brand-blue/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-orange to-brand-red flex items-center justify-center text-white font-bold text-xl font-display mb-3 shadow-lg">
              ST
            </div>
            <h1 className="font-display font-bold text-xl text-gray-900">SabariyaTech</h1>
            <p className="text-xs text-gray-500 mt-0.5 font-medium tracking-wider uppercase">Offer Letter Manager</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Email Address" type="email" placeholder="admin@sabariyatech.com" required value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-700">Password</label>
              <div className="relative">
                <input type={show ? 'text' : 'password'} placeholder="••••••••" required value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="block w-full h-9 pl-3 pr-9 text-[13px] border border-gray-200 rounded-lg bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-blue focus:border-brand-blue" />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {show ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <Button type="submit" loading={loading} className="w-full mt-2">
              <Lock size={14} /> Sign In
            </Button>
          </form>

          <p className="text-center text-[11px] text-gray-400 mt-6">SabariyaTech HR Management System v1.0</p>
        </div>
        <p className="text-center text-xs text-gray-400 mt-4">Default: admin@sabariyatech.com / Admin@123456</p>
      </div>
    </div>
  );
}
