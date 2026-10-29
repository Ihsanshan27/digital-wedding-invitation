'use client';

import React, { useState, Suspense } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Heart, Mail, Lock, Eye, EyeOff, Loader2, ShieldAlert, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

// Inner component that uses useSearchParams — must be inside Suspense
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallback = searchParams?.get('callbackUrl');
  const urlError = searchParams?.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === 'unauthorized' ? 'Anda tidak memiliki akses ke halaman tersebut.' : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      const msg =
        result.error === 'CredentialsSignin'
          ? 'Email atau password salah. Silakan coba lagi.'
          : result.error;
      setError(msg);
      setIsLoading(false);
    } else {
      // Fetch session to determine role-based redirection
      const session = await getSession();
      const role = (session?.user as any)?.role;

      if (rawCallback && rawCallback !== '/admin') {
        router.push(rawCallback);
      } else if (role === 'client') {
        router.push('/client-portal');
      } else {
        router.push('/admin');
      }
    }
  };

  const handleDemoLogin = async (role: 'admin' | 'client') => {
    setIsLoading(true);
    setError(null);
    const creds =
      role === 'admin'
        ? { email: 'admin@weddingapp.com', password: 'admin123' }
        : { email: 'romeo@weddingapp.com', password: 'client123' };

    const result = await signIn('credentials', { ...creds, redirect: false });

    if (result?.error) {
      setError('Demo login gagal. Pastikan database sudah di-seed.');
      setIsLoading(false);
    } else {
      router.push(role === 'admin' ? '/admin' : '/client-portal');
    }
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-white">Masuk ke Akun Anda</h2>
        <p className="text-xs text-slate-400">
          Gunakan email &amp; password yang telah terdaftar di sistem.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300"
        >
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
          <p className="text-xs leading-relaxed">{error}</p>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-4 top-3.5 text-slate-500" />
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@weddingapp.com"
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60 focus:border-amber-400 transition"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label htmlFor="login-password" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-4 top-3.5 text-slate-500" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-11 pr-12 py-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400/60 focus:border-amber-400 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-bold text-sm hover:from-amber-400 hover:to-yellow-400 shadow-xl shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Masuk Sekarang'}
        </motion.button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-800" />
        <span className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">atau demo cepat</span>
        <div className="h-px flex-1 bg-slate-800" />
      </div>

      {/* Quick Demo Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleDemoLogin('admin')}
          disabled={isLoading}
          className="py-3 px-4 rounded-2xl bg-slate-800 border border-slate-700 hover:border-amber-400/50 hover:bg-slate-700 text-xs font-bold text-slate-200 hover:text-amber-300 transition flex flex-col items-center gap-1 disabled:opacity-50"
        >
          <span className="text-lg">🛡️</span>
          Login sebagai Admin
        </button>
        <button
          type="button"
          onClick={() => handleDemoLogin('client')}
          disabled={isLoading}
          className="py-3 px-4 rounded-2xl bg-slate-800 border border-slate-700 hover:border-rose-400/50 hover:bg-slate-700 text-xs font-bold text-slate-200 hover:text-rose-300 transition flex flex-col items-center gap-1 disabled:opacity-50"
        >
          <span className="text-lg">💑</span>
          Login sebagai Klien
        </button>
      </div>

      {/* Demo Credentials Info */}
      <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2 text-xs text-slate-400">
        <p className="font-semibold text-slate-300 text-xs uppercase tracking-wider">Kredensial Demo:</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <p className="text-amber-400 font-medium">Admin:</p>
            <p>admin@weddingapp.com</p>
            <p className="font-mono">admin123</p>
          </div>
          <div>
            <p className="text-rose-400 font-medium">Klien:</p>
            <p>romeo@weddingapp.com</p>
            <p className="font-mono">client123</p>
          </div>
        </div>
      </div>

      <Link
        href="/"
        className="flex items-center justify-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Kembali ke Landing Page
      </Link>
    </div>
  );
}

// Fallback skeleton saat Suspense loading
function LoginSkeleton() {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 shadow-2xl flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative blobs */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-slate-950 to-slate-950 pointer-events-none" />
      <div className="absolute top-20 left-20 w-72 h-72 bg-amber-400/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo / Brand */}
        <div className="text-center mb-8 space-y-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 shadow-2xl shadow-amber-500/30 mx-auto"
          >
            <Heart className="w-8 h-8 fill-current" />
          </motion.div>
          <h1 className="text-2xl font-serif font-extrabold text-white tracking-tight">
            NikahLink Platform
          </h1>
          <p className="text-xs text-slate-400">Multi-Tenant Digital Wedding Invitation SaaS</p>
        </div>

        {/* Wrap LoginForm in Suspense — required for useSearchParams in Next.js 14 */}
        <Suspense fallback={<LoginSkeleton />}>
          <LoginForm />
        </Suspense>
      </motion.div>
    </div>
  );
}
