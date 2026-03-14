"use client";
import { useState, useEffect } from "react";
import { MEALS, CATS } from "../../app/constants/constants";

const iClass = "w-full p-2 border border-gray-500 rounded-xl text-sm";
const lClass = "text-xs font-semibold text-gray-500 block mb-1";

export default function EntryForm({ uid, editingEntry, onClose, onSaved, onAddEntry, onEditEntry }) {
  const isEdit = !!editingEntry;
  const [food, setFood] = useState("");
  const [meal, setMeal] = useState("Breakfast");
  const [category, setCategory] = useState("Carbs");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // LOGIC - ทำงานต่อเมื่อไปแก้ไขตอนกดปุ่ม "Edit" มันจะดึงข้อมูดเดิมมาก่อนแก้ไข
  useEffect(() => {
    if (editingEntry) {
      setFood(editingEntry.food || ""); 
      setMeal(editingEntry.meal || "Breakfast");
      setCategory(editingEntry.category || "Carbs");
      setDate(editingEntry.date || new Date().toISOString().split("T")[0]);
      setNotes(editingEntry.notes || "");
    }
  }, [editingEntry]);

  // ฟังก์ชันบันทึกข้อมูลตอนกด "Save Entry" (แยกกรณี เพิ่มใหม่-แก้ไข)
  async function handleSubmit() {
    setError(""); 
    if (!food.trim()) { setError("กรุณากรอกชื่ออาหาร!"); return; }

    setLoading(true);
    try {
      const data = { food: food.trim(), meal, category, date, notes: notes.trim() };
      if (isEdit) await onEditEntry(editingEntry.id, data); 
      else await onAddEntry(data);

      onSaved?.(); onClose();} 
    catch (err) { setError("บันทึกไม่สำเร็จ"); } 
    finally { setLoading(false); }
  }

  return (
    // เปลี่ยนแค่บรรทัดแรกสุดของส่วน return ในทั้ง 2 ไฟล์ เป็นโค้ดนี้:
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[1000] p-4" 
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-[20px] w-full max-w-[440px] overflow-hidden">
        <div className="px-6 py-5 border-b-4 border-green-600 flex items-center justify-between">
          <h5 className="m-0 font-bold text-base">
            {isEdit ? "✏️ Edit Entry" : "➕ Add Food Entry"}</h5>
          <button onClick={onClose} className="bg-transparent border-none cursor-pointer text-xl text-gray-700"> x </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4">
          {error && <div className="bg-red-100 text-red-800 rounded-lg px-3 py-2 text-[.85rem]">{error}</div>}
          
          <div><label className={lClass}>ชื่ออาหาร *</label> <input type="text" className={iClass} placeholder="เช่น ข้าวผัดกะเพรา" value={food} onChange={e => setFood(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={lClass}>มื้ออาหาร</label><select className={iClass} value={meal} onChange={e => setMeal(e.target.value)}>{MEALS.map(m => <option key={m} value={m}>{m}</option>)}</select></div>
            <div><label className={lClass}>หมวดหมู่</label><select className={iClass} value={category} onChange={e => setCategory(e.target.value)}>{CATS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
          </div>
          <div><label className={lClass}>วันที่</label> <input type="date" className={iClass} value={date} onChange={e => setDate(e.target.value)} /></div>
          <div><label className={lClass}>หมายเหตุ (ถ้ามี)</label> <input type="text" className={iClass} placeholder="เพิ่มเติม..." value={notes} onChange={e => setNotes(e.target.value)} /></div>
        </div>
        
        <div className="px-6 py-4 border-t border-slate-100 flex gap-3 justify-end">
          <button onClick={onClose}
            className="bg-slate-100 border-none rounded-[10px] px-5 py-[.55rem] text-[.88rem] font-semibold cursor-pointer text-slate-700 hover:bg-slate-200 transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={loading}
            className={`bg-gradient-to-br from-green-700 to-green-600 text-white border-none rounded-[10px] px-6 py-[.55rem] text-[.88rem] font-bold transition-opacity ${loading ? "opacity-70 cursor-not-allowed" : "cursor-pointer hover:opacity-90"}`}>{loading ? "Saving..." : "Save Entry"}</button>
        </div>
      </div>
    </div>
  );
}