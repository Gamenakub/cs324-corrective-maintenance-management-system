'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import ReCAPTCHA from 'react-google-recaptcha';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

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
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(data?.message || 'Login failed');
        return;
      }

      setUserRole(data?.user?.role);
      setShowCaptcha(true);
    } catch (err) {
      setError('Network error');
      setLoading(false);
    }
  };

  const handleCaptchaVerify = async (token: string | null) => {
    if (!token || !userRole) return;

    try {
      const res = await fetch(`${process.env.API_URL}/auth/verify-captcha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token }),
      });

      const data = await res.json();
      alert("captcha verify response: " + JSON.stringify(data));

      if (!res.ok) {
        setError('Captcha verification failed:RESPONSE NOT OK');
        return;
      }
      redirectToFirstPage(userRole);
    } catch {
      setError('Captcha verification failed:ERROR');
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
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        {!showCaptcha && (
          <>
            <h1 className="text-3xl flex justify-center font-bold text-gray-800 mb-4">
              เข้าสู่ระบบ
            </h1>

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

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-white font-semibold shadow-md hover:bg-blue-500 transition disabled:opacity-50"
            >
              {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </>
        )}

        {showCaptcha && (
          <div className="flex flex-col items-center">
            <p className="mb-4 text-gray-700">กรุณายืนยัน CAPTCHA เพื่อเข้าสู่ระบบ</p>
            <ReCAPTCHA
              sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
              onChange={(token) => handleCaptchaVerify(token)}
            />
            {error && <p className="mt-2 text-red-600">{error}</p>}
          </div>
        )}
      </div>
    </main>
  );
}
