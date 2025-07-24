'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function RoleLoginPage() {
  const router = useRouter();

  const handleLogin = (role: string) => {
    router.push(`/${role}`);
  };

  return (
    <main className="relative min-h-screen">
      {/* Background image */}
      <Image
        src="/background-cmms.jpg"
        alt="Background"
        fill
        className="object-cover z-0"
        priority
      />

      {/* Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="bg-white bg-opacity-90 backdrop-blur p-10 rounded-xl shadow-xl text-center space-y-6 max-w-md w-full">
          <h1 className="text-2xl font-bold text-gray-800">เข้าสู่ระบบด้วยบทบาท</h1>
          <p className="text-gray-600">กรุณาเลือกบทบาทเพื่อเข้าสู่ระบบ</p>

          <div className="flex justify-center gap-6 flex-wrap mt-6">
            {/* Production manager */}
            <div className="w-28 flex justify-center">
            <button
              onClick={() => handleLogin('production-manager')}
              className="flex flex-col items-center hover:scale-105 transition"
            >
              <Image
                src="/icons/production-manager-icon.png"
                alt="หัวหน้าฝ่ายผลิต"
                width={64}
                height={64}
              />
              <span className="mt-2 text-sm text-gray-700">หัวหน้าฝ่ายผลิต</span>
            </button>
            </div>

            {/* Maintenance manager */}
            <div className="w-28 flex justify-center">
            <button
              onClick={() => handleLogin('maintenance-manager')}
              className="flex flex-col items-center hover:scale-105 transition"
            >
              <Image
                src="/icons/maintenance-manager-icon.png"
                alt="หัวหน้าฝ่ายซ่อมบำรุง"
                width={64}
                height={64}
              />
              <span className="mt-2 text-sm text-gray-700">หัวหน้าซ่อมบำรุง</span>
            </button>
            </div>

            {/* Technician */}
            <div className="w-28 flex justify-center">
            <button
              onClick={() => handleLogin('maintenance-technician')}
              className="flex flex-col items-center hover:scale-105 transition"
            >
              <Image
                src="/icons/maintenance-technician.png"
                alt="ช่างซ่อม"
                width={64}
                height={64}
              />
              <span className="mt-2 text-sm text-gray-700">ช่างซ่อม</span>
            </button>
            </div>

            {/* Storage */}
            <div className="w-28 flex justify-center">
            <button
              onClick={() => handleLogin('storage')}
              className="flex flex-col items-center hover:scale-105 transition"
            >
              <Image
                src="/icons/storage.png"
                alt="ฝ่ายคลัง"
                width={64}
                height={64}
              />
              <span className="mt-2 text-sm text-gray-700">ฝ่ายคลัง</span>
            </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
