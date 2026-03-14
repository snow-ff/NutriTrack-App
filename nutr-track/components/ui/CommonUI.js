import { CCOL } from "../../app/constants/constants";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// ป้ายกำกับมื้ออาหาร (ตารางและฟอร์มใช้ร่วมกัน)กำหนดสีไว้ในตัวแปร s
export function MealBadge({ meal }) {
    const s = { 
        breakfast: "bg-emerald-100 text-emerald-800", 
        lunch: "bg-blue-100 text-blue-800", 
        dinner: "bg-violet-100 text-violet-800", 
        snack: "bg-rose-100 text-rose-800" };
    return <span className={`${s[meal?.toLowerCase()] || "bg-slate-100 text-slate-700"} rounded-full px-3 py-0.5 text-xs font-semibold`}>{meal}</span>;
}

// ป้ายหมวดหมู่อาหารแบบมีขอบแว่นสีๆ
export function CatTag({ cat }) {
    const c = CCOL[cat] || "#6B7280";
    return <span style={{ background: c + "22", color: c, border: `1px solid ${c}44` }} className="rounded-full px-3 py-0.5 text-xs font-semibold">{cat}</span>;
}

// กล่องสถิติสี่เหลี่ยม 4 กล่องที่อยู่บนหน้า Dashboard
export function StatCard({ icon, iconColor, bg, val, sub, label }) {
    return (
        <div className="bg-white rounded-[20px] p-5 shadow-sm border-[1.5px] border-slate-100">
            <div className="w-[46px] h-[46px] rounded-xl flex items-center justify-center text-xl mb-3" style={{ background: bg }}>
                <FontAwesomeIcon icon={icon} style={{ color: iconColor }} />
            </div>
            <div className="text-[1.7rem] font-bold text-slate-800 leading-none">{val}</div>
            <div className="h-px bg-slate-200 my-2" />
            <div className="text-[.8rem] text-slate-500">{sub}</div>
            <div className="text-[.7rem] text-slate-400 font-semibold mt-0.5">{label}</div>
        </div>
    );
}
