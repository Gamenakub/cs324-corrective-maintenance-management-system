'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import ReCAPTCHA from 'react-google-recaptcha';

export default function LoginPage() {
  const router = useRouter();
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const roleRoutes: Record<string, string> = {
    MT: '/role-page/maintenance-technician',
    MM: '/role-page/maintenance-manager',
    PM: '/role-page/production-manager',
    S: '/role-page/storage',
  };

  const redirectToFirstPage = (role: string) => {
    const path = roleRoutes[role];
    if (path) router.replace(path);
    else router.replace('/');
  };

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch(`${process.env.API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId,
          password,
          captchaToken,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data?.message || 'Login failed');
        recaptchaRef.current?.reset();
        setCaptchaToken(null);
        return;
      }

      setSuccess(true);
      redirectToFirstPage(data?.user?.role);
    } catch (err) {
      setError('Network error');
      setLoading(false);
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    }
  };

  const handleCaptchaChange = (token: string | null) => {
    setCaptchaToken(token);
  };

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch(`${process.env.API_URL}/auth/check`, {
          method: 'GET',
          credentials: 'include',
        });
        const data = await res.json();
        if (res.ok && data?.role) {
          redirectToFirstPage(data?.role);
        }
      } catch {}
    }
    checkAuth();
  }, [router]);

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url('/background-cmms.jpg')` }}
    > 
      {/* ปุ่มด้านขวาบน */}
      <button
        onClick={() => router.push('/role-selection')}
        className="absolute top-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-700 transition"
      >
        เลือก Role
      </button>

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-3xl flex justify-center font-bold text-gray-800 mb-4">
          เข้าสู่ระบบ
        </h1>

        {/* Email */}
        <div className="mb-4">
          <label htmlFor="userId" className="block text-sm font-medium text-gray-700">
            อีเมล
          </label>
          <input
            type="email"
            id="userId"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="your@example.com"
          />
        </div>

        {/* Password */}
        <div className="mb-4">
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

        <div className="mb-4 flex justify-center">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
            onChange={handleCaptchaChange}
          />
        </div>

        {error && <p className="mb-4 text-red-600">{error}</p>}
        {success && <p className="mb-4 text-green-600">Login successful!</p>}

        <button
          onClick={handleLogin}
          disabled={
            loading ||
            !userId ||
            !password
          }
          className="w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-white font-semibold shadow-md hover:bg-blue-500 transition disabled:opacity-50"
        >
          {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
        </button>
      </div>
    </main>
  );
}
