"use client";
import { useState } from "react";

const iClass = "w-full py-[.55rem] px-[.85rem] border-[1.5px] border-gray-300 rounded-[10px] text-[.9rem] outline-none bg-white transition-colors duration-200 focus:border-green-600 box-border";
const lClass = "text-[.82rem] font-semibold text-gray-700 mb-[.3rem] block";
const pBtn = (l) => `w-full bg-gradient-to-br from-green-700 to-green-600 text-white rounded-[10px] py-[.65rem] text-[.95rem] font-bold transition-opacity duration-200 ${l ? "opacity-70 cursor-not-allowed" : "cursor-pointer hover:opacity-90"}`;

function PwInput({ value, onChange, onKeyDown, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? "text" : "password"} className={`${iClass} pr-16`}
        placeholder={placeholder} value={value} onChange={onChange} onKeyDown={onKeyDown} />
      <button onClick={() => setShow(!show)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-600 cursor-pointer text-xs font-semibold transition-colors duration-200">
        {show ? "ซ่อน" : "แสดง"} {/* โชว์/ซ่อนรหัสผ่าน */}
      </button>
    </div>
  );
}

export default function AuthDialog({ onSignIn, onSignUp }) {
  const [tab, setTab] = useState("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [siEmail, setSiEmail] = useState("");
  const [siPw, setSiPw] = useState("");
  const [suName, setSuName] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suPw, setSuPw] = useState("");

  // ฟังก์ชันเมื่อผู้ใช้กดปุ่ม "Sign In"
  const handleSignIn = async () => {
    setError("");
    if (!siEmail || !siPw) return setError("กรอก Email และ Password ด้วยนะ");
    setLoading(true);
    try { await onSignIn(siEmail, siPw); }
    catch { setError("Email หรือ Password ไม่ถูกต้อง"); }
    finally { setLoading(false); }
  };

  // ฟังก์ชันเมื่อผู้ใช้กดปุ่ม "Create Account"
  const handleSignUp = async () => {
    setError("");
    if (!suName || !suEmail || !suPw) return setError("กรอกให้ครบทุกช่องนะ");
    if (suPw.length < 6) return setError("Password ต้องมีอย่างน้อย 6 ตัวอักษร");
    setLoading(true);
    try { await onSignUp(suName, suEmail, suPw); }
    catch (e) { setError(e.message || "สมัครไม่สำเร็จ ลองใหม่อีกครั้ง"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#e3f8ec] flex items-center justify-center p-4">
      <div className="bg-white rounded-[20px] shadow-[0_8px_40px_rgba(0,0,0,.1)] w-full max-w-[420px] px-8 pt-8 pb-6">

        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🥗</div> {/* โลโก้กับชื่อ */}
          <h2 className="font-bold text-[1.4rem] text-green-700 m-0">NutriTrack</h2>
          <p className="text-slate-500 text-[.82rem] mt-1 mb-0">Nutrition Behavior Monitoring System</p>
        </div>
        {/* กล่องนอก+กล่องใน */}
        <div className="flex bg-[#e3f8ec] rounded-[10px] p-1 mb-6">
          {["signin", "signup"].map((t) => (
            <button key={t} onClick={() => { setTab(t); setError(""); }}
              className={`flex-1 rounded-lg py-2 font-semibold text-[.88rem] transition-all duration-200 cursor-pointer 
              ${tab === t ? "bg-white text-green-700 shadow-[0_1px_6px_rgba(0,0,0,.09)]" : "bg-transparent text-slate-500"}`}>
              {t === "signin" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        {error && <div className="bg-red-100 text-red-800 rounded-lg px-[.85rem] py-[.6rem] text-[.85rem] mb-4">{error}</div>}

        {tab === "signin" && (
          <div className="flex flex-col gap-4">
            <div><label className={lClass}>Email</label>
              <input type="email" className={iClass} placeholder="your@email.com" value={siEmail} onChange={e => setSiEmail(e.target.value)} /></div>
            <div><label className={lClass}>Password</label>
              <PwInput value={siPw} onChange={e => setSiPw(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSignIn()} placeholder="••••••••" /></div>
            <button onClick={handleSignIn} disabled={loading} className={pBtn(loading)}>
              {loading ? "กำลังเข้าสู่ระบบ" : "Sign In"}</button>
          </div>
        )}

        {tab === "signup" && (
          <div className="flex flex-col gap-4">
            <div><label className={lClass}>ชื่อ-นามสกุล</label>
              <input type="text" className={iClass} placeholder="Somchai Jaidee" value={suName} onChange={e => setSuName(e.target.value)} /></div>
            <div><label className={lClass}>อีเมล</label>
              <input type="email" className={iClass} placeholder="your@email.com" value={suEmail} onChange={e => setSuEmail(e.target.value)} /></div>
            <div><label className={lClass}>รหัสผ่าน</label>
              <PwInput value={suPw} onChange={e => setSuPw(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSignUp()} placeholder="อย่างน้อย 6 ตัว" /></div>
            
            <button onClick={handleSignUp} disabled={loading} className={pBtn(loading)}>{loading ? "กำลังสมัคร..." : "Create Account"}</button>
          </div>
        )}

        <p className="text-center text-slate-400 text-[.78rem] mt-6 pt-4 border-t border-slate-100">Track behavior — not calories. 🌿</p>
      </div>
    </div>
  );
}