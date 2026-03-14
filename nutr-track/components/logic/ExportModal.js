"use client";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileExport } from "@fortawesome/free-solid-svg-icons";

const iClass = "w-full p-2 border border-gray-500 rounded-xl text-sm";
const lClass = "text-xs font-semibold text-gray-500 block mb-1";

export default function ExportModal({ entries, onClose }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // กรองข้อมูลที่จะส่งออกตามช่วงเวลา (Start Date -> End Date)
  const filtered = entries.filter(e => {
    if (from && e.date < from) return false;
    if (to && e.date > to) return false;
    return true;
  });

  // ฟังก์ชันสร้างไฟล์ Excel (CSV) และบีบบังคับให้เบราว์เซอร์ดาวน์โหลด
  const doExport = () => {
    const header = ["Date", "Meal Type", "Category", "Food Name", "Notes"];
    const rows = filtered.map(e => [
      e.date, e.meal, e.category,
      `"${(e.food || "").replace(/"/g, '""')}"`,
      `"${(e.notes || "").replace(/"/g, '""')}"`,
    ]);
    const csv = "\uFEFF" + [header.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nutritrack_export.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[1000] p-4" 
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-[20px] w-full max-w-[440px]">
        <div className="px-6 py-5 flex justify-between items-center">
          <h3 className="m-0 font-bold text-base">ส่งออกข้อมูล CSV 📄</h3>
          <button onClick={onClose} className="bg-transparent border-none cursor-pointer text-xl text-gray-700"> x </button>
        </div>

        <div className="px-6 flex flex-col gap-4">
          <div><label className={lClass}>ตั้งแต่วันที่</label>
            <input type="date" className={iClass} value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div><label className={lClass}>ถึงวันที่</label>
            <input type="date" className={iClass} value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <div className="bg-green-50 py-3 rounded-xl text-center text-green-700 font-bold">
            พบข้อมูล {filtered.length} รายการ
          </div>
        </div>

        <div className="px-6 pb-6 mt-4">
          <button
            onClick={doExport}
            disabled={filtered.length === 0}
            className={`w-full py-3 rounded-xl font-bold text-white border-none 
              ${filtered.length > 0 ? "bg-green-600 cursor-pointer" : "bg-gray-300"}`}>
            <FontAwesomeIcon icon={faFileExport} className="mr-2" />ดาวน์โหลดไฟล์
          </button>
        </div>
      </div>
    </div>
  );
}