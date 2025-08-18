'use client';

import { useState } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const roleRoutes: Record<string, string> = {
    MT: '/role-page/maintenance-technician',
    MM: '/role-page/maintenance-manager',
    PM: '/role-page/production-manager',
    S: '/role-page/storage',
  };

  function redirectToFirstPage(role: string) {
    const path = roleRoutes[role];
    if (path) {
      router.replace(path);
    } else {
      router.replace('/');
    }
  }

  const handleRegister = async () => {
    setError(null);
    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch(`${process.env.API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError('Login failed');
        setLoading(false);
        return;
      }
      setSuccess(true);
      setLoading(false);
      redirectToFirstPage(data?.user?.role);

    } catch (err) {
      setError('Network error');
      setLoading(false);
    }
  };
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch(`${process.env.API_URL}/auth/check`, {
          method: 'GET',
          credentials: 'include',
        });
        const data = await res.json();
        if (res.ok) {
          redirectToFirstPage(data?.role); // มี cookie แล้วให้ไปหน้าแรก
          console.log(data?.role)
        }
        else {
          
        }
      } catch { }
    }
    checkAuth();
  }, [router]);


  return (
    <main
      className="flex min-h-screen items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage: `url('/background-cmms.jpg')`,
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="flex justify-center text-3xl font-bold text-gray-800 mb-4">สมัครบัญชีผู้ใช้</h1>
        <p className="flex justify-center text-gray-600 mb-6">มีบัญชีผู้ใช้แล้ว ?
          <Link href="/">
            <span className='pl-2 underline cursor-pointer'>เข้าสู่ระบบ</span>
          </Link>
        </p>

        {/* Name Input */}
        <div className='flex justify-between gap-2'>
            <div className="mb-4 flex-1">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                ชื่อ
            </label>
            <input
                type="name"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="Andrew Smith"
            />
            </div>
            <div className="mb-4 flex-1">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                นามสกุล
            </label>
            <input
                type="name"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="Andrew Smith"
            />
            </div>
        </div>

        {/* Email Input */}
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            อีเมล
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="your@example.com"
          />
        </div>

        {/* Password Input */}
        <div className="mb-6">
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            รหัสผ่าน
          </label>
          <div className="relative mt-1">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
            >
              {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {error && <p className="mb-4 text-red-600">{error}</p>}
        {success && <p className="mb-4 text-green-600">Login successful!</p>}

        {/* Confirm Password Input */}
        <div className="mb-6">
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
            ยืนยันรหัสผ่าน
          </label>
          <div className="relative mt-1">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
            >
              {showConfirmPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {error && <p className="mb-4 text-red-600">{error}</p>}
        {success && <p className="mb-4 text-green-600">Login successful!</p>}


        {/* Register Button */}
        <button
          onClick={handleRegister}
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-white font-semibold shadow-md hover:bg-blue-500 transition disabled:opacity-50"
        >
          {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
        </button>
      </div>
    </main>
  );
}
