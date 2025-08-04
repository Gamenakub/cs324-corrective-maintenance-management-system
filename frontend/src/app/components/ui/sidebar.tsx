'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/app/context/AuthContext';
import {
  DashboardOutlined,
  SettingsOutlined,
  LogoutOutlined,
  AssignmentOutlined,
  Build,
  Inventory2Outlined
} from '@mui/icons-material';

export default function Sidebar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  const role = user?.role as Role;
  if (!role || !menuByRole[role]) return null;
  return (
    <aside className="w-[252px] h-screen bg-white shadow-sm flex flex-col justify-between py-4 sticky top-0">
      {/* Logo + Menu */}
      <div>
        <div className="flex items-center px-6 pb-6">
          <Image src="/logo.png" alt="CMMS Logo" width={64} height={64} />
          <span className="text-2xl font-semibold ml-2">CMMS</span>
        </div>

        {/* Main Menu */}
        <div className="px-4 space-y-2">
          {menuByRole[role].map((item, index) => (
            <Link
              key={index}
              href={item.href}
              className="flex items-center gap-2 w-full py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-100"
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Options */}
      <div className="px-4 flex flex-col gap-2 pb-4">
        <Link href="#" className="flex items-center gap-2 text-sm hover:text-blue-500">
          <SettingsOutlined fontSize="small" />
          ตั้งค่า
        </Link>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-left hover:text-blue-500"
        >
          <LogoutOutlined fontSize="small" />
          ออกจากระบบ
        </button>
      </div>
    </aside>
  );
}

type Role = 'PM' | 'MT' | 'MM' | 'S';

const menuByRole: Record<Role, { label: string; icon: React.ReactNode; href: string }[]> = {
  PM: [
    { label: 'รายการซ่อมบำรุง', icon: <DashboardOutlined fontSize="small" />, href: '/requests' },
  ],
  MT: [
    { label: 'งานซ่อมบำรุง', icon: <Build fontSize="small" />, href: '/my-tasks' },
  ],
  MM: [
    { label: 'รายการซ่อมบำรุง', icon: <DashboardOutlined fontSize="small" />, href: '/summary' },
    { label: 'วางแผนซ่อมบำรุง', icon: <AssignmentOutlined fontSize="small" />, href: '/assignment' },
  ],
  S: [
    { label: 'จัดการคลัง', icon: <Inventory2Outlined fontSize="small" />, href: '/inventory' },
  ],
};
