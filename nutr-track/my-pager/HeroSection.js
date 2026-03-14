"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faTh } from "@fortawesome/free-solid-svg-icons";

export default function HeroSection({ entries, setPage }) {

  // LOGIC ฟังก์ชันต่างๆ ที่ใช้เพื่อโชว์บนหน้าแรก (จำนวน, หมวดหมู่รัวๆ, จำนวนวัน)
  const safeEntries = entries || [];
  const totalEntries = safeEntries.length;
  const uniqueDays = new Set(safeEntries.map(e => e.date)).size;
  const topCat = (() => { const c = {}; safeEntries.forEach(e => { c[e.category] = (c[e.category] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || "—"; })();

  const statPills = [
    { label: "รายการทั้งหมด", value: totalEntries, color: "#44c7ff" },
    { label: "หมวดยอดนิยม", value: topCat, color: "#edff61" },
    { label: "จำนวนวันที่ติดตาม", value: uniqueDays, color: "#3fffb9" },
  ];

  // UI/ตกแต่ง
  return (
    <div className="w-full h-[calc(100vh-120px)] bg-gradient-to-br from-[#0a5c35] to-green-600 flex items-center relative overflow-hidden">

      {/* Grid overlay */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.04) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.04) 2px,transparent 2px)", backgroundSize: "40px 40px" }} />

      {/* content */}
      <div className="max-w-[1200px] mx-auto w-full px-12 relative z-10">

        {/* ข้อความซ้าย */}
        <div className="max-w-[560px]">
          <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs font-semibold text-white/90 mb-6">
            🌿 Nutrition Tracking
          </span>
          <h2 className="text-[3.5rem] font-bold text-white leading-[1.1] mb-4">
            Track your<br /><span className="text-green-300">nutrition</span><br />behavior daily
          </h2>
          <p className="text-white/75 text-[1.1rem] leading-relaxed mb-8">
            บันทึกมื้ออาหาร วิเคราะห์นิสัยการกิน<br />และดูสถิติในรูปแบบกราฟที่เข้าใจง่าย
          </p>

          <div className="flex gap-3">
            {/* ปุ่มสลับหน้า (เปลี่ยน page=entries หรือ page=dashboard) */}
            <button onClick={() => setPage("entries")}
              className="bg-white text-green-700 border-none rounded-[10px] px-8 py-3.5 font-bold text-base cursor-pointer flex items-center gap-2 shadow-lg hover:bg-green-50 hover:-translate-y-1 transition-all duration-200">
              <FontAwesomeIcon icon={faPlus} /> Add Food Entry
            </button>
            <button onClick={() => setPage("dashboard")}
              className="bg-white/10 border-[1.5px] border-white/35 text-white rounded-[10px] px-8 py-3.5 font-semibold text-base cursor-pointer flex items-center gap-2 hover:bg-white/25 hover:-translate-y-1 transition-all duration-200">
              <FontAwesomeIcon icon={faTh} /> View Dashboard
            </button>
          </div>
        </div>

        {/* Stat Pills ขวา */}
        <div className="absolute right-12 top-1/2 -translate-y-1/2 flex flex-col gap-2.5">
          {statPills.map(p => (
            <div key={p.label} className="bg-white/10 border border-white/20 rounded-full px-4 py-2 text-[.8rem] text-white font-medium backdrop-blur-sm whitespace-nowrap flex items-center justify-between gap-6">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />{p.label}
              </span>
              <span className="font-bold" style={{ color: p.color }}>{p.value}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}