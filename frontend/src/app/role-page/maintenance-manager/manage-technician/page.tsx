'use client';

import { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { Button } from '@/app/components/ui/button';
import { PageHeader } from '@/app/components/ui/page-header';
import { useCreateUser } from '@/app/hooks/users/useCreateUser';
import { UserRole } from '@/app/enum/user-role.enum';
import { UserStatus } from '@/app/enum/user-status.enum';

export default function CreateTechnicianPage() {
  const [userId, setUserId] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { registerUser, loading, error } = useCreateUser();

  const handleRegister = async () => {
    if (!userId || !name || !password || !confirmPassword) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    if (password !== confirmPassword) {
      alert('รหัสผ่านไม่ตรงกัน');
      return;
    }

    const payload = {
      userId: userId.trim(),
      name: name.trim(),
      password: password.trim(),
      role: UserRole.MaintenanceTech,
      status: UserStatus.ACTIVE,
    };

    const success = await registerUser(payload);
    if (success) {
      alert('สร้างบัญชีผู้ใช้ช่างซ่อมบำรุงสำเร็จ!');
      setUserId('');
      setName('');
      setPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader />
      <div className= "max-w-4xl mx-auto py-6 px-4">
      <div className="max-w-3xl mx-auto mt-8 bg-white rounded-xl shadow-md mx-4 p-6">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
          สมัครผู้ใช้ช่างซ่อมบำรุง
        </h1>

        <div className="space-y-5">
          {/* User ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              รหัสผู้ใช้
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-300 focus:outline-none"
              placeholder="เช่น TECH-001"
              disabled={loading}
            />
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ชื่อ-นามสกุล
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-300 focus:outline-none"
              placeholder="ชื่อเต็ม"
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              รหัสผ่าน
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-300 focus:outline-none"
                placeholder="••••••••"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500"
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ยืนยันรหัสผ่าน
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-300 focus:outline-none"
                placeholder="••••••••"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500"
              >
                {showConfirmPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <p className="text-sm text-red-600 font-medium bg-red-50 border border-red-200 rounded-md p-2">
              {error}
            </p>
          )}

          {/* Submit Button */}
          <Button
            onClick={handleRegister}
            disabled={loading}
            className={`w-full py-3 font-semibold rounded-lg shadow-sm transition ${
              loading
                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            {loading ? 'กำลังสมัคร...' : 'สร้างผู้ใช้'}
          </Button>
        </div>
      </div>
    </div>
    </div>
  );
}
