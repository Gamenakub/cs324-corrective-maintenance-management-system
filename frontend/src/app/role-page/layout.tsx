'use client';
import Sidebar from '../components/ui/sidebar';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <Sidebar/>
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  );
}
