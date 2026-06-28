"use client"; 
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";

// นำเข้า Logic เชื่อมต่อ Firebase
import { auth } from "./lib/firebase";
import { listenEntries, addEntry, editEntry, deleteEntry } from "./lib/NutriItems";
import { signIn, signUp, logOut } from "./lib/Auth";

// ส่วนประกอบ (Components)
import AuthDialog from "../components/logic/AuthDialog";
import Navbar from "../components/ui/Navbar";
import HeroSection from "../my-pager/HeroSection";
import Dashboard from "../my-pager/Dashboard.js";
import EntriesPage from "../my-pager/EntriesPage";

// กำหนด Types ข้อมูล
type User = { uid: string; displayName?: string; email?: string };
type Entry = { id: string; date: string; meal: string; category: string; food: string; notes?: string };

// LOGIC: จัดการสถานะระบบและข้อมูลหลักของแอป 
export default function NutriTrack() {
  // 1. STATES จัดการข้อมูลหลักของแอป 
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]); // ข้อมูลอาหาร(เหมือน todos ในLab)
  const [page, setPage] = useState<string>("home");

  // 2.EFFECTS ดึงข้อมูลจาก Firebase และเช็คสถานะการ Login
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u as User | null);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  useEffect(() => {
    // ดึงข้อมูล Real-time 
    if (!user) { setEntries([]); return; }
    const unsub = listenEntries(user.uid, (list: Entry[]) => setEntries(list));
    return unsub;
  }, [user]);

  // 2.5. CRUD Handlers (State Lifting)
  // ฟังก์ชันตัวกลาง เอาไว้ให้หน้าอื่นๆเรียกใช้เพื่อไปสั่งจัดการข้อมูล (เพิ่ม/แก้/ลบ) ใน Firebase อีกที
  const handleAddEntry = async (data: Omit<Entry, 'id'>) => {
    if (!user) return;
    await addEntry(user.uid, data as any);
  };

  const handleEditEntry = async (id: string, data: Partial<Entry>) => {
    if (!user) return;
    await editEntry(user.uid, id, data);
  };

  const handleDeleteEntry = async (id: string) => {
    if (!user) return;
    await deleteEntry(user.uid, id);
  };

  // 2.6. Auth Handlers (State Lifting)
  // ฟังก์ชันตัวกลาง สำหรับการ Login, Sign up และ Logout
  const handleSignIn = async (email: string, pw: string) => {
    const u = await signIn(email, pw);
    setUser(u as User);
    setPage("home");
  };

  const handleSignUp = async (name: string, email: string, pw: string) => {
    const u = await signUp(name, email, pw);
    setUser(u as User);
    setPage("home");
  };

  const handleSignOut = async () => {
    await logOut();
    setUser(null);
  };

  // 3. หน้า Loading
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff]">
        <div className="text-center">
          <div className="text-[3rem] mb-3">🥗</div>
          <p className="text-[#15803d] font-semibold font-['Prompt']">
            Loading NutriTrack...
          </p>
        </div>
      </div>
    );
  }

  // 4.ตรวจสอบการ Login
  if (!user) {
    return <AuthDialog onSignIn={handleSignIn} onSignUp={handleSignUp} />;
  }

  // 5.ส่วนหน้าตาเว็บ (UI/ตกแต่ง) Layout ของหน้าเว็บ, Navbar/Footer
  return (
    <div className="min-h-screen flex flex-col bg-[#e3f8ec] font-['Prompt'] text-gray-800">

      {/* ส่วน Navbar ด้านบน */}
      <Navbar currentPage={page} setPage={setPage} user={user} onSignOut={handleSignOut} />
      <main className="flex-1 w-full">
        <section className="w-full">
          {page === "home" && <HeroSection entries={entries} setPage={setPage} />}
          {page === "dashboard" && <Dashboard entries={entries} />}
          {page === "entries" && <EntriesPage entries={entries} 
            uid={user.uid} onAddEntry={handleAddEntry} onEditEntry={handleEditEntry} onDeleteEntry={handleDeleteEntry} setPage={setPage} />}
        </section>

      </main>
      {/* FOOTER */}
      <footer className="h-16 bg-[#15803d] shadow-[0_-8px_20px_rgba(0,0,0,0.20)] z-10 py-6 w-full">
        <div className="container mx-auto text-center">
          <p className="text-white m-0 text-sm">© 2026 Natthanicha Hinhan. All rights reserved.</p>
          {/* ถ้าจะปรับความสูง ให้แก้ที่ py-4 เป็น py-2 หรือ py-6 */}
        </div>
      </footer>
    </div>
  );
}