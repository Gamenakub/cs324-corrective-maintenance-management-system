'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/app/context/AuthContext';
import {
  Assignment,
  AddCircleOutline,
  PrecisionManufacturing,
  BuildCircle,
  Category,
  NoteAdd,
  ShoppingCart,
  HomeRepairService,
  Engineering,
  RequestQuote,
  ShoppingBag,
  Inventory2,
  Outbound,
  ShoppingCartCheckout,
  SettingsOutlined,
  LogoutOutlined,
  AccountCircleOutlined,
  PersonAddAlt,
  AddBox,
} from '@mui/icons-material';
import { useRouter, usePathname } from 'next/navigation';

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname(); // 👈 ใช้เพื่อตรวจสอบ path ปัจจุบัน
  const { user, logout } = useAuth();
  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    router.push('/role-selection');
  };

  const role = user?.role as Role;
  if (!role || !menuByRole[role]) return null;

  return (
    <aside className="w-[220px] h-screen bg-white shadow-sm flex flex-col justify-between py-4 sticky top-0 print:hidden">
      {/* Logo + Menu */}
      <div>
        <div className="flex items-center px-6 pb-6">
          <Image src="/logo.png" alt="CMMS Logo" width={64} height={64} />
          <span className="text-2xl font-semibold ml-2">CMMS</span>
        </div>

        {/* Main Menu */}
        <div className="px-4 space-y-2">
          {menuByRole[role].map((item, index) => {
            const isActive = pathname === item.href; // 👈 เช็คว่าหน้าปัจจุบันตรงกับ href หรือไม่
            return (
              <Link
                key={index}
                href={item.href}
                className={`flex items-center gap-2 w-full py-2 px-3 rounded-lg text-sm font-medium
                  ${isActive ? 'bg-gray-200 text-blue-600' : 'hover:bg-gray-100'}
                `}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Options */}
      <div className="px-4 flex flex-col gap-4 pb-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-left hover:text-blue-500"
        >
          <LogoutOutlined fontSize="small" />
          ออกจากระบบ
        </button>
      </div>
    </aside>
  );
}
type Role = 'PM' | 'MT' | 'MM' | 'ST';

const menuByRole: Record<Role, { label: string; icon: React.ReactNode; href: string }[]> = {
  PM: [
    { label: 'รายการคำขอซ่อมบำรุง', icon: <Assignment fontSize="small" />, href: '/role-page/production-manager/request-dashboard' },
    { label: 'สร้างคำขอแจ้งซ่อม', icon: <AddCircleOutline fontSize="small" />, href: '/role-page/production-manager/create-request' },    
    { label: 'รายการเครื่องจักร', icon: <PrecisionManufacturing fontSize="small" />, href: '/role-page/production-manager/machine-dashboard' },
    { label: 'เพิ่มเครื่องจักร', icon: <BuildCircle fontSize="small" />, href: '/role-page/production-manager/manage-machine' },
    { label: 'รายการประเภทเครื่องจักร', icon: <Category fontSize="small" />, href: '/role-page/production-manager/machinetype-dashboard' },
    { label: 'เพิ่มประเภทเครื่องจักร', icon: <NoteAdd fontSize="small" />, href: '/role-page/production-manager/manage-machinetype' },
    { label: 'รายการคำขอซื้ออะไหล่', icon: <ShoppingCart fontSize="small" />, href: '/role-page/production-manager/part-purchase-dashboard' },
    { label: 'รายงานการซ่อมบำรุง', icon: <Assignment fontSize="small" />, href: '/role-page/production-manager/report' },
  ],
  MT: [
    { label: 'รายการงานซ่อมบำรุง', icon: <HomeRepairService fontSize="small" />, href: '/role-page/maintenance-technician/task-dashboard' },
    { label: 'รายการคำขอซ่อมบำรุง', icon: <Assignment fontSize="small" />, href: '/role-page/maintenance-technician/request-dashboard' },
    { label: 'รายการคำขอเบิกอะไหล่', icon: <RequestQuote fontSize="small" />, href: '/role-page/maintenance-technician/part-request-dashboard' },
    { label: 'รายการคำขอซื้ออะไหล่', icon: <ShoppingBag fontSize="small" />, href: '/role-page/maintenance-technician/part-purchase-dashboard' },
    { label: 'รายงานซ่อมบำรุง', icon: <Assignment fontSize="small" />, href: '/role-page/maintenance-technician/report' },
  ],
  MM: [
    { label: 'รายการคำขอซ่อมบำรุง', icon: <Assignment fontSize="small" />, href: '/role-page/maintenance-manager/request-dashboard' },
    { label: 'รายการงานซ่อมบำรุง', icon: <Assignment fontSize="small" />, href: '/role-page/maintenance-manager/task-dashboard' },
    { label: 'รายการช่างซ่อมบำรุง', icon: <Engineering fontSize="small" />, href: '/role-page/maintenance-manager/technician-dashboard' },
    { label: 'เพิ่มช่างซ่อมบำรุง', icon: <PersonAddAlt fontSize="small" />, href: '/role-page/maintenance-manager/manage-technician' },
    { label: 'รายการคำขอเบิกอะไหล่', icon: <RequestQuote fontSize="small" />, href: '/role-page/maintenance-manager/part-request-dashboard' },
    { label: 'รายการคำขอซื้ออะไหล่', icon: <ShoppingBag fontSize="small" />, href: '/role-page/maintenance-manager/part-purchase-dashboard' },
    { label: 'รายงานการซ่อมบำรุง', icon: <Assignment fontSize="small" />, href: '/role-page/maintenance-manager/report' },
  ],
  ST: [
    { label: 'รายการอะไหล่', icon: <Inventory2 fontSize="small" />, href: '/role-page/storage/part-dashboard' },
    { label: 'เพิ่มอะไหล่', icon: <AddBox fontSize="small" />, href: '/role-page/storage/manage-part' },
    { label: 'รายการคำขอเบิกอะไหล่', icon: <Outbound fontSize="small" />, href: '/role-page/storage/part-request-dashboard' },
    { label: 'รายการคำขอซื้ออะไหล่', icon: <ShoppingCartCheckout fontSize="small" />, href: '/role-page/storage/part-purchase-dashboard' },
    { label: 'รายงานการซ่อมบำรุง', icon: <Assignment fontSize="small" />, href: '/role-page/storage/report' },
  ],
};