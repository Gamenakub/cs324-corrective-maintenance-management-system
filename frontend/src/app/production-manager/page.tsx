import React from "react";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Search, PlusCircle, Bell, UserCircle } from "lucide-react";

const MaintenanceCard = ({ title, status, progress, daysLeft}: any) => (
  <Card className="w-full max-w-xs shadow-lg">
    <CardContent className="p-4">
      <h4 className="font-semibold text-base">{title}</h4>
      <p className="text-sm text-muted-foreground">{status}</p>
      <div className="mt-3">
        <div className="text-xs mb-1">ความคืบหน้า</div>
        <div className="flex items-center gap-2">
          <progress className="w-full" value={progress} max={100} />
          <span className="text-sm">{progress}%</span>
        </div>
        <div className="text-xs text-muted-foreground mt-1">⏰ เหลือเวลา {daysLeft} วัน</div>
      </div>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const mockCards = [
    {
      title: "ซ่อมบำรุงจอแสดงผล",
      status: "สายพานมีปัญหา",
      progress: 75,
      daysLeft: 3,
      imageUrl: "/sample-image.png",
    },
    {
      title: "ซ่อมบำรุง",
      status: "กำลังดำเนินการ",
      progress: 85,
      daysLeft: "x",
      imageUrl: "/placeholder.png",
    },
  ];

  return (
    <div className="min-h-screen bg-white flex">
      

      {/* Main Content */}
      <main className="flex-1 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-xl font-bold">หัวหน้าฝ่ายผลิต</h1>
            <p className="text-sm ">หน้าแสดงรายการซ่อมบำรุง</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center rounded px-3 py-1">
              <Search className="w-4 h-4 mr-2 text-gray-500" />
              <Input className="border-0 bg-transparent focus-visible:ring-0" placeholder="ค้นหารายการซ่อมบำรุง" />
            </div>
            <Button className="flex items-center gap-1">
              <PlusCircle className="w-4 h-4" /> สร้างคำขอ
            </Button>
            <Button><Bell /></Button>
            <Button><UserCircle /></Button>
          </div>
        </div>

        {/* Card Sections */}
        <section className="mb-6">
          <h2 className="text-lg  font-semibold mb-4">คำขอใหม่</h2>
          <div className="flex gap-4 flex-wrap">
            {mockCards.map((card, i) => (
              <MaintenanceCard key={i} {...card} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg  font-semibold mb-4">คำขอระหว่างดำเนินการ</h2>
          <div className="flex gap-4 flex-wrap">
            {mockCards.map((card, i) => (
              <MaintenanceCard key={i} {...card} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
