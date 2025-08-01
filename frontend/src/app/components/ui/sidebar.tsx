'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

// ✅ Material Icons
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';


export default function Sidebar() {
  return (
    <aside className="w-[252px] h-screen bg-white shadow-sm flex flex-col justify-between py-4 sticky top-0">
      {/* Logo + Menu */}
      <div>
        <div className="flex items-center px-6 pb-6">
          <Image src="/logo.png" alt="CMMS Logo" width={64} height={64} />
          <span className="text-2xl  font-semibold ml-2">CMMS</span>
        </div>

        {/* Main Menu */}
        <div className="px-4">
          <Link
            href="#"
            className="flex items-center gap-2 w-full py-2 px-3 bg-gray-100 rounded-lg text-sm  font-medium"
          >
            <DashboardOutlinedIcon fontSize="small" />
            รายการซ่อมบำรุง
          </Link>
        </div>
      </div>

      {/* Bottom Options */}
      <div className="px-4 flex flex-col gap-2 pb-4">
        <Link
          href="#"
          className="flex items-center gap-2 text-sm  hover:text-indigo-700"
        >
          <SettingsOutlinedIcon fontSize="small" />
          ตั้งค่า
        </Link>

        <Link
          href="#"
          className="flex items-center gap-2 text-sm  hover:text-indigo-700"
        >
          <LogoutOutlinedIcon fontSize="small" />
          ออกจากระบบ
        </Link>
      </div>
    </aside>
  );
}
