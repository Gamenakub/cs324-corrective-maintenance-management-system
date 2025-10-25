// 'use client';

// import React, { useRef } from "react";

// type Machine = {
//   name: string;
//   model: string;
// };

// type StatusLog = {
//   id: number;
//   status: string;
//   updatedBy: string;
//   updatedAt: string;
// };

// type Task = {
//   id: number;
//   name: string;
//   technician: string;
//   machine: Machine;
//   details: string;
//   logs: StatusLog[];
// };

// type RequestDoc = {
//   type: "เบิก" | "ซื้อ";
//   docNo: string;
//   date: string;
// };

// type RepairRequest = {
//   id: number;
//   requester: string;
//   operator: string;
//   department: string;
//   date: string;
//   description: string;
//   requestDocs?: RequestDoc[];
//   tasks: Task[];
// };

// type MaintenanceReportProps = {
//   repairRequest: RepairRequest;
// };

// export default function MaintenanceReport({ repairRequest }: MaintenanceReportProps) {
//   const reportRef = useRef<HTMLDivElement>(null);

//   const handleDownload = async () => {
//     if (reportRef.current) {
//       const html2pdf = (await import("html2pdf.js")).default;
//       html2pdf()
//         .set({
//           margin: 10,
//           filename: `maintenance-report-${repairRequest.id}.pdf`,
//           image: { type: "jpeg", quality: 0.98 },
//           html2canvas: { scale: 2 },
//           jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
//         })
//         .from(reportRef.current)
//         .save();
//     }
//   };

//   return (
//     <div style={{ backgroundColor: "#e5e7eb" }} className="flex justify-center print:block p-4 print:p-0 min-h-screen">
//       <div
//         ref={reportRef}
//         style={{ backgroundColor: "#ffffff", color: "#111827" }}
//         className="shadow-lg w-[210mm] min-h-[297mm] p-8 print:p-4 print:shadow-none mx-auto"
//       >
//         {/* Header */}
//         <div className="text-center mb-6">
//           <h1 className="text-2xl font-bold">รายงานผลการซ่อมเครื่องจักร</h1>
//           <p className="text-sm text-gray-600">บริษัท ตัวอย่าง จำกัด</p>
//         </div>

//         {/* Info */}
//         <div className="grid grid-cols-2 gap-4 mb-6">
//           <div>
//             <p><span className="font-bold">ผู้แจ้งซ่อม:</span> {repairRequest.requester}</p>
//             <p><span className="font-bold">ผู้ดำเนินการ:</span> {repairRequest.operator}</p>
//             <p><span className="font-bold">แผนก:</span> {repairRequest.department}</p>
//           </div>
//           <div>
//             <p><span className="font-bold">วันที่:</span> {repairRequest.date}</p>
//           </div>
//         </div>

//         {/* Task List */}
//         <div className="mb-6">
//           <p className="font-bold mb-2">งานย่อย:</p>

//           {repairRequest.tasks.map((task, idx) => (
//             <div key={task.id} className="border border-gray-300 rounded-md mb-4 p-4">
//               <h3 className="font-bold text-base mb-2">
//                 {idx + 1}. {task.name}
//               </h3>
//               <p className="text-sm mb-1"><b>ช่างผู้ซ่อม:</b> {task.technician}</p>
//               <p className="text-sm mb-1">
//                 <b>เครื่องจักร:</b> {task.machine.name} ({task.machine.model})
//               </p>
//               <p className="text-sm mb-3"><b>รายละเอียด:</b> {task.details}</p>

//               {/* Task Logs */}
//               {task.logs && task.logs.length > 0 && (
//                 <>
//                   <p className="font-bold mt-2 mb-1 text-sm">ประวัติสถานะ:</p>
//                   <table className="w-full border text-sm">
//                     <thead className="bg-gray-100">
//                       <tr>
//                         <th className="border px-2 py-1">วันที่อัปเดต</th>
//                         <th className="border px-2 py-1">สถานะ</th>
//                         <th className="border px-2 py-1">ผู้ดำเนินการ</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {task.logs.map((log) => (
//                         <tr key={log.id}>
//                           <td className="border px-2 py-1 text-center">{log.updatedAt}</td>
//                           <td className="border px-2 py-1">{log.status}</td>
//                           <td className="border px-2 py-1">{log.updatedBy}</td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </>
//               )}
//             </div>
//           ))}
//         </div>

//         {/* Request Docs */}
//         {repairRequest.requestDocs && repairRequest.requestDocs.length > 0 && (
//           <div className="mb-6 overflow-auto">
//             <p className="font-bold mb-2">เอกสารที่เกี่ยวข้อง (ใบขอเบิก/ซื้อ):</p>
//             <table className="w-full border text-sm">
//               <thead className="bg-gray-100">
//                 <tr>
//                   <th className="border px-2 py-1">ประเภท</th>
//                   <th className="border px-2 py-1">เลขที่เอกสาร</th>
//                   <th className="border px-2 py-1">วันที่</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {repairRequest.requestDocs.map((doc, idx) => (
//                   <tr key={idx}>
//                     <td className="border px-2 py-1 text-center">{doc.type}</td>
//                     <td className="border px-2 py-1">{doc.docNo}</td>
//                     <td className="border px-2 py-1">{doc.date}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}

//         {/* Description */}
//         <div className="mb-6">
//           <p className="font-bold mb-2">หมายเหตุเพิ่มเติม:</p>
//           <p className="text-sm">{repairRequest.description}</p>
//         </div>

//         {/* Signatures */}
//         <div className="grid grid-cols-2 gap-20 mt-12">
//           <div className="text-center">
//             <p>........................................</p>
//             <p className="text-sm">หัวหน้าแผนกซ่อมบำรุง</p>
//           </div>
//           <div className="text-center">
//             <p>........................................</p>
//             <p className="text-sm">หัวหน้าแผนกผลิต</p>
//           </div>
//         </div>
//       </div>

//       {/* Floating Download Button */}
//       <div className="fixed top-4 right-4 z-50 print:hidden">
//         <button
//           style={{ backgroundColor: "#facc15", color: "#000000" }}
//           onClick={handleDownload}
//           className="px-6 py-2 rounded-lg shadow-lg hover:opacity-90 transition"
//         >
//           ดาวน์โหลด PDF
//         </button>
//       </div>
//     </div>
//   );
// }
