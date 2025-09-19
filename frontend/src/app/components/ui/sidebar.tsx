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
  Inventory2Outlined,
  AccountCircleOutlined,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';

export default function Sidebar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    router.push('/role-selection');
  };

  const role = user?.role as Role;
  if (!role || !menuByRole[role]) return null;
  return (
    <aside className="w-[200px] h-screen bg-white shadow-sm flex flex-col justify-between py-4 sticky top-0">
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
      <div className="px-4 flex flex-col gap-4 pb-4">
        <Link href="/profile" className="flex items-center gap-2 text-sm hover:text-blue-500">
          <AccountCircleOutlined fontSize="small" />
          โปรไฟล์
        </Link>

        <Link href="/settings" className="flex items-center gap-2 text-sm hover:text-blue-500">
          <SettingsOutlined fontSize="small" />
          ตั้งค่า
        </Link>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-left hover:text-blue-500"
        > <LogoutOutlined fontSize="small" />
          ออกจากระบบ </button>
      </div>
    </aside>
  );
}

type Role = 'PM' | 'MT' | 'MM' | 'ST';

const menuByRole: Record<Role, { label: string; icon: React.ReactNode; href: string }[]> = {
  PM: [
    { label: 'รายการซ่อมบำรุง', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/production-manager/request-dashboard' },
    { label: 'รายการเครื่องจักร', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/production-manager/machine-dashboard' },
    { label: 'ประเภทเครื่องจักร', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/production-manager/machinetype-dashboard' },
    { label: 'คำขอซื้ออะไหล่', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/production-manager/part-purchase-dashboard' },
  ],
  MT: [
    { label: 'งานซ่อมบำรุง', icon: <Build fontSize="small" />, href: '/role-page/maintenance-technician/task-dashboard' },
  ],
  MM: [
    { label: 'รายการซ่อมบำรุง', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/maintenance-manager/request-dashboard' },
    { label: 'รายการช่างซ่อมบำรุง', icon: <AssignmentOutlined fontSize="small" />, href: '/role-page/maintenance-manager/technician-dashboard' },
    { label: 'คำขอเบิกอะไหล่', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/maintenance-manager/part-request-dashboard' },
    { label: 'คำขอซื้ออะไหล่', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/maintenance-manager/part-purchase-dashboard' },
  ],
  ST: [
    { label: 'รายการอะไหล่', icon: <Inventory2Outlined fontSize="small" />, href: '/role-page/storage/part-dashboard' },
    { label: 'คำขอเบิกอะไหล่', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/storage/part-request-dashboard' },
    { label: 'คำขอซื้ออะไหล่', icon: <DashboardOutlined fontSize="small" />, href: '/role-page/storage/part-purchase-dashboard' },
  ],
};
