'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export default function RoleLoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const handleLogin = async (role: string) => {
    try {
      const res = await fetch(`${process.env.API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: `${role}@example.com`,
          password: '123456',           
        }),
      });

      if (!res.ok) {
        throw new Error(`Login failed: ${res.status}`);
      }

      const data = await res.json();
      login(data.user);
      console.log('Login success:', data);

      router.push(`/role-page/${role}`);
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed');
    }
  };

  return (
    <main className="relative min-h-screen">
      <Image
        src="/background-cmms.jpg"
        alt="Background"
        fill
        className="object-cover z-0"
        priority
      />

      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="bg-white bg-opacity-90 backdrop-blur p-10 rounded-xl shadow-xl text-center space-y-6 max-w-md w-full">
          <h1 className="text-2xl font-bold text-gray-800">เข้าสู่ระบบด้วยบทบาท</h1>
          <p className="text-gray-600">กรุณาเลือกบทบาทเพื่อเข้าสู่ระบบ</p>

          <div className="flex justify-center gap-6 flex-wrap mt-6">
            {[
              { key: 'production-manager', label: 'หัวหน้าฝ่ายผลิต', icon: 'production-manager-icon.png' },
              { key: 'maintenance-manager', label: 'หัวหน้าซ่อมบำรุง', icon: 'maintenance-manager-icon.png' },
              { key: 'maintenance-technician', label: 'ช่างซ่อม', icon: 'maintenance-technician.png' },
              { key: 'storage', label: 'ฝ่ายคลัง', icon: 'storage.png' },
            ].map(({ key, label, icon }) => (
              <div key={key} className="w-28 flex justify-center">
                <button
                  onClick={() => handleLogin(key)}
                  className="flex flex-col items-center hover:scale-105 transition"
                >
                  <Image src={`/icons/${icon}`} alt={label} width={64} height={64} />
                  <span className="mt-2 text-sm text-gray-700">{label}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
