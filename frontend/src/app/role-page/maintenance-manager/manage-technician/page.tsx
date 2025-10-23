'use client';

import { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { Button } from '@/app/components/ui/button';
import { PageHeader } from '@/app/components/ui/page-header';
import { useCreateUser } from '@/app/hooks/users/useCreateUser';
import { UserRole } from '@/app/enum/user-role.enum';
import { UserStatus } from '@/app/enum/user-status.enum';

export default function RegisterUserPage() {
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

    const role = UserRole.MT
    const status = UserStatus.ACTIVE
    const success = await registerUser({ userId, name, password, role, status});
    if (success) {
      alert('✅ สร้างบัญชีผู้ใช้ช่างซ่อมบำรุงสำเร็จ!');
      setUserId('');
      setName('');
      setPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-3xl mx-auto bg-white shadow rounded-lg py-6 px-4 mt-6">
        <h1 className="text-3xl font-bold text-center mb-4">สมัครผู้ใช้ช่างซ่อมบำรุง</h1>

        {/* User ID */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">รหัสผู้ใช้</label>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
            placeholder="เช่น TECH-001"
          />
        </div>

        {/* Name */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">ชื่อ-นามสกุล</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
            placeholder="ชื่อเต็ม"
          />
        </div>

        {/* Password */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">รหัสผ่าน</label>
          <div className="mt-1 relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500"
            >
              {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">ยืนยันรหัสผ่าน</label>
          <div className="mt-1 relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500"
            >
              {showConfirmPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && <p className="text-red-600 mb-4">{error}</p>}

        {/* Register Button */}
        <Button
          onClick={handleRegister}
          disabled={loading}
          className="w-full bg-blue-400 hover:bg-blue-500 text-white font-medium rounded-lg py-3 shadow-md"
        >
          {loading ? 'กำลังสมัคร...' : 'สร้างผู้ใช้'}
        </Button>
      </div>
    </div>
  );
}
