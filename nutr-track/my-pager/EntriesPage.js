"use client";
import { useState } from "react";
import EntryForm from "../components/logic/EntryForm";
import ExportModal from "../components/logic/ExportModal";
import { MealBadge, CatTag } from "../components/ui/CommonUI";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash, faPlus, faSearch, faFileExport, faArrowLeft } from "@fortawesome/free-solid-svg-icons";

const PER = 7;

export default function EntriesPage({ entries, uid, onAddEntry, onEditEntry, onDeleteEntry, setPage }) {
  // LOGIC ฟังก์ชันต่างๆ ที่ใช้คำนวณและจัดการข้อมูล จะรวมอยู่ตรงนี้ทั้งหมด (ห้ามแก้โค้ดส่วนนี้)
  const [search, setSearch] = useState("");
  const [curPage, setCurPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [showDelModal, setShowDelModal] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  
  // ฟังก์ชันยืนยันทำงานเมื่อกดปุ่ม "ลบ"
  const confirmDelete = async () => {
    if (!delTarget) return;
    await 
    onDeleteEntry(delTarget.id); 
    setShowDelModal(false); setDelTarget(null);
  };

  const filtered = entries.filter(e => {
    const q = search.toLowerCase();
    return !q || e.food?.toLowerCase().includes(q) || e.category?.toLowerCase().includes(q) || e.meal?.toLowerCase().includes(q);
  });

  const pages = Math.ceil(filtered.length / PER);
  const rows = filtered.slice((curPage - 1) * PER, curPage * PER);

  // UI/ตกแต่ง
  return (
    <>
      <div className="max-w-[1200px] mx-auto px-6 pt-6 pb-2 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-2xl text-slate-800 m-0">Food Entries</h1>
          <p className="text-slate-500 text-sm mt-1 mb-0">จัดการการกินของคุณ</p>
        </div>
        <button 
          onClick={() => setPage("dashboard")}
          className="flex items-center gap-2 bg-white text-slate-600 hover:text-green-700 border border-slate-200 hover:border-green-300 rounded-lg px-4 py-2 text-sm font-semibold transition-all shadow-sm hover:shadow cursor-pointer group"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="text-xs text-slate-400 group-hover:text-green-600 transition-transform group-hover:-translate-x-0.5" />
          <span>Dashboard</span>
        </button>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="relative flex-1 max-w-[360px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <FontAwesomeIcon icon={faSearch} /></span>
            <input type="text" placeholder="หาชื่ออาหาร, หมวดหมู่..."
              className="bg-white py-2 pl-9 pr-3 border-[1.5px] border-slate-300 rounded-lg text-sm w-full outline-none focus:border-green-500" value={search} onChange={e => { setSearch(e.target.value); setCurPage(1); }} />
          </div>

          <div className="flex gap-2">
            <button onClick={() => setShowExport(true)}
              className="bg-white border border-green-200 text-green-700 rounded-lg px-4 py-2 text-sm font-semibold hover:bg-[#eafff1] cursor-pointer">
                <FontAwesomeIcon icon={faFileExport} className="mr-1.5" />Export CSV</button>
            <button onClick={() => { setEditingEntry(null); setShowForm(true); }}
              className="bg-green-700 hover:bg-green-800 text-white rounded-lg px-4 py-2 text-sm font-bold cursor-pointer">
                <FontAwesomeIcon icon={faPlus} className="mr-1.5" />Add Entry</button>
          </div>
        </div>

        <div className="bg-white border border-slate-100 shadow-md rounded-2xl overflow-hidden min-h-[560px] flex flex-col">
          {filtered.length === 0 ? (
            <div className="text-center py-24 flex-1">
              <div className="text-5xl text-slate-200 mb-2"><FontAwesomeIcon icon={faSearch} /></div>
              <h6 className="text-slate-400 font-bold">ไม่พบข้อมูล</h6>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto flex-1">
                <table className="w-full min-w-[900px] border-collapse table-fixed">
                  <thead className="sticky top-0 bg-[#c1e8cf] border-b-2 border-green-700 text-green-900">
                    <tr>
                      {/* หัวตาราง */}
                      {[["Date", "12%"], ["Meal", "12%"], ["Category", "16%"], ["Food Name", "25%"], ["Notes", "20%"], ["Actions", "15%"]].map(([h, w]) => (
                        <th key={h} style={{ width: w }} className={`p-4 text-sm font-bold ${h === "Actions" ? "text-center" : "text-left"}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(e => (
                      <tr key={e.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="p-3 truncate"><span className="bg-slate-100 border border-slate-200 text-slate-600 rounded-full px-2.5 py-0.5 text-xs font-semibold">{e.date}</span></td>
                        <td className="p-3 truncate"><MealBadge meal={e.meal} /></td>
                        <td className="p-3 truncate"><CatTag cat={e.category} /></td>
                        <td className="p-3 font-medium text-sm truncate" title={e.food}>{e.food}</td>
                        <td className="p-3 text-slate-500 text-sm truncate" title={e.notes || ""}>{e.notes || "—"}</td>
                        <td className="p-3 text-center">

                          {/* ปุ่มแก้ไข */}
                          <button onClick={() => { setEditingEntry(e); setShowForm(true); }}
                            className="mx-1 text-blue-500 border border-blue-500 hover:bg-blue-100 p-2 rounded-lg cursor-pointer">
                            <FontAwesomeIcon icon={faEdit} /></button>

                          {/* ปุ่มลบ (แล้วเรียก Popup ยืนยัน) */}
                          <button onClick={() => { setDelTarget({ id: e.id, food: e.food }); setShowDelModal(true); }}
                            className="mx-1 text-red-500 border border-red-500 hover:bg-red-100 p-2 rounded-lg cursor-pointer">
                            <FontAwesomeIcon icon={faTrash} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center p-4 gap-1.5 mt-auto bg-slate-50 border-t border-slate-100">
                  <button onClick={() => setCurPage(p => Math.max(1, p - 1))} disabled={curPage === 1} className="bg-white border rounded px-3 py-1.5 disabled:opacity-40 cursor-pointer">‹</button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setCurPage(p)} className={`rounded px-2.5 py-1 cursor-pointer ${p === curPage ? "bg-green-700 text-white" : "bg-white border"}`}>{p}</button>
                  ))}
                  <button onClick={() => setCurPage(p => Math.min(pages, p + 1))} disabled={curPage === pages} className="bg-white border rounded px-3 py-1.5 disabled:opacity-40 cursor-pointer">›</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showForm && <EntryForm uid={uid} editingEntry={editingEntry} onClose={() => { setShowForm(false); setEditingEntry(null); }} onAddEntry={onAddEntry} onEditEntry={onEditEntry} />}
      {showExport && <ExportModal entries={entries} onClose={() => setShowExport(false)} />}

      {/* Delete Modal Section หน้าต่าง Pop-up สำหรับยืนยันลบทิ้งจริงๆ! */}
      {showDelModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[1000] p-4"
          onClick={e => e.target === e.currentTarget && setShowDelModal(false)}>
          <div className="bg-white rounded-2xl p-6 text-center w-[300px] shadow-xl">
            <h6 className="font-bold text-lg mb-2 text-slate-800">ยืนยันการลบ?</h6>
            <p className="text-sm text-slate-500 mb-6">ต้องการลบ "{delTarget?.food}"?</p>
            <div className="flex gap-2">
              <button onClick={() => setShowDelModal(false)} className="flex-1 bg-slate-100 rounded-lg py-2 cursor-pointer font-semibold">ยกเลิก</button>
              <button onClick={confirmDelete} className="flex-1 bg-red-500 text-white rounded-lg py-2 cursor-pointer font-bold">ยืนยัน</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}