"use client";
import { useEffect, useRef } from "react";
import { CATS, CCOL } from "../app/constants/constants";
import { StatCard } from "../components/ui/CommonUI";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookOpen, faChartLine, faCalendarDay, faClock } from "@fortawesome/free-solid-svg-icons";

// LOGIC ฟังก์ชันช่วยคำนวณสถิติและเตรียมข้อมูลสำหรับกราฟ(งดแตะ)
function waitForChart(cb, tries = 0) {
  if (typeof window !== "undefined" && window.Chart) cb(window.Chart);
  else if (tries < 30) setTimeout(() => waitForChart(cb, tries + 1), 100);
}
function topCat(entries) { const c = {}; entries.forEach(e => { c[e.category] = (c[e.category] || 0) + 1; }); 
  return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || "—"; } // หมวดหมู่อาหารที่กินบ่อยที่สุด
function uniqueDays(entries) { return new Set(entries.map(e => e.date)).size; } // กินอาหารไปแล้วกี่วัน(ไม่ซ้ำ)
function lastEntryDate(entries) { return entries.length ? [...entries.map(e => e.date)].sort().reverse()[0] : "—"; } // หาวันที่บันทึกล่าสุด
function getThisWeek(entries) {
  const now = new Date(), day = now.getDay();
  const mon = new Date(now); mon.setDate(now.getDate() - (day === 0 ? 6 : day - 1)); mon.setHours(0, 0, 0, 0);
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6); sun.setHours(23, 59, 59, 999);
  return entries.filter(e => { const d = new Date(e.date); return d >= mon && d <= sun; }); //เอาวันที่ปัจจุบันมาทอนถอยหลังหาวันจันทร์แล้วตัดจบที่วันอาทิตย์ เพื่อเอาข้อมูลแค่ 7 วันล่าสุดนี้!
}

// หน้าเว็บ 
export default function Dashboard({ entries }) {
  const donutRef = useRef(null);
  const barRef = useRef(null);
  const lineRef = useRef(null);
  const charts = useRef({});

  // LOGIC สร้างกราฟโดยใช้ Chart.js (งดแตะ)
  useEffect(() => {
    Object.values(charts.current).forEach(c => { 
      try { c.destroy(); } 
      catch (e) { } });
    charts.current = {};
    waitForChart((Chart) => {
      // หมวดหมู่อาหาร-กราฟโดนัท
      const dist = {}; CATS.forEach(c => (dist[c] = 0));
      entries.forEach(e => { 
        if (dist[e.category] !== undefined) dist[e.category]++; });
      const labels = Object.keys(dist), vals = Object.values(dist), colors = labels.map(l => CCOL[l]);
      const total = vals.reduce((a, b) => a + b, 0);
      if (donutRef.current) charts.current.donut = new Chart(donutRef.current, {
        type: "doughnut",
        data: { labels, datasets: [{ data: vals, backgroundColor: colors, borderColor: "#fff", borderWidth: 3, hoverOffset: 8 }] },
        options: { cutout: "62%", responsive: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => { const p = total ? ((c.parsed / total) * 100).toFixed(1) : 0; return ` ${c.label}: ${c.parsed} (${p}%)`; } } } } },
      });

      // มื้ออาหาร-กราฟแท่ง
      const mfreq = { Breakfast: 0, Lunch: 0, Dinner: 0, Snack: 0 };
      getThisWeek(entries).forEach(e => { 
        if (mfreq[e.meal] !== undefined) mfreq[e.meal]++; });
      if (barRef.current) charts.current.bar = new Chart(barRef.current, {
        type: "bar",
        data: { labels: Object.keys(mfreq), datasets: [{ data: Object.values(mfreq), backgroundColor: ["#6EE7B7", "#93C5FD", "#C4B5FD", "#FCA5A5"], borderRadius: 10, borderSkipped: false }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: "#f1f5f9" } }, x: { grid: { display: false } } } },
      });
      
      // วันในสัปดาห์-กราฟเส้น
      const now = new Date(), dday = now.getDay();
      const mon = new Date(now); mon.setDate(now.getDate() - (dday === 0 ? 6 : dday - 1)); mon.setHours(0, 0, 0, 0);
      const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const DAY_COLORS = ["#FCD34D", "#F9A8D4", "#6EE7B7", "#ff9a53", "#93C5FD", "#C4B5FD", "#FCA5A5"];
      const counts = DAYS.map((_, i) => { 
        const dt = new Date(mon); dt.setDate(mon.getDate() + i); 
        const ds = [dt.getFullYear(), String(dt.getMonth() + 1).padStart(2, "0"), String(dt.getDate()).padStart(2, "0")].join("-"); 
        return entries.filter(e => e.date === ds).length; });
      const getDayEntries = (dayIndex) => {
        const dt = new Date(mon); dt.setDate(mon.getDate() + dayIndex);
        const ds = [dt.getFullYear(), String(dt.getMonth() + 1).padStart(2, "0"), String(dt.getDate()).padStart(2, "0")].join("-");
        return entries.filter(e => e.date === ds);
      };
      // สร้างกราฟเส้น
      if (lineRef.current) charts.current.line = new Chart(lineRef.current, {
        type: "line",
        data: { labels: DAYS, datasets: [{ data: counts, borderColor: "#10B981", backgroundColor: "rgba(16,185,129,.08)", fill: true, tension: 0.3, pointBackgroundColor: counts.map((n, i) => n > 0 ? DAY_COLORS[i] : "#CBD5E1"), pointBorderColor: "#fff", pointBorderWidth: 2, pointRadius: 7, pointHoverRadius: 10 }] },
        options: {
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (ctx) => {
                  return `${ctx[0].label}`;
                },
                label: (ctx) => {
                  const dayEntries = getDayEntries(ctx.dataIndex);
                  const meals = { Breakfast: 0, Lunch: 0, Dinner: 0, Snack: 0 };
                  dayEntries.forEach(e => { if (meals[e.meal] !== undefined) meals[e.meal]++; });

                  return [
                    `Entries: ${dayEntries.length}`,
                    `Breakfast: ${meals.Breakfast}`,
                    `Lunch: ${meals.Lunch}`,
                    `Dinner: ${meals.Dinner}`,
                    `Snack: ${meals.Snack}`
                  ];
                }
              }
            }
          },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: "#f1f5f9" } }, x: { grid: { display: false } } }
        },
      });
    });
  }, [entries]);

  // UI/ตกแต่ง ของกราฟและกล่องสถิติได้ที่นี่
  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="px-6 pt-6 pb-2">
        <h1 className="font-bold text-2xl text-slate-800 m-0">Dashboard</h1>
        <p className="text-slate-500 text-[.88rem] mt-1 mb-0">ดูภาพรวมและกราฟสถิติการกินอาหาร</p>
      </div>

      <div className="px-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={faBookOpen} iconColor="#38bdf8" bg="#e0f2fe" val={entries.length} sub="TOTAL ENTRIES" label="รายการทั้งหมด" />
          <StatCard icon={faChartLine} iconColor="#a78bfa" bg="#f3e8ff" val={topCat(entries)} sub="MOST FREQUENT CATEGORY" label="หมวดที่พบมากที่สุด" />
          <StatCard icon={faCalendarDay} iconColor="#f59e0b" bg="#fef9c3" val={lastEntryDate(entries)} sub="LAST ENTRY DATE" label="วันที่บันทึกล่าสุด" />
          <StatCard icon={faClock} iconColor="#34d399" bg="#dcfce7" val={uniqueDays(entries)} sub="DAYS TRACKED" label="จำนวนวันที่บันทึก" />
        </div>

        <div className="flex gap-4 mb-4 flex-wrap">
          <div className="bg-white rounded-2xl p-5 shadow-sm border-[1.5px] border-slate-100 shrink-0 min-w-[260px]">
            <div className="font-bold text-[.95rem] text-slate-800">Category Distribution</div>
            <div className="text-[.8rem] text-slate-500 mb-4">สัดส่วนหมวดหมู่อาหารที่บริโภคทั้งหมด</div>
            
            <div className="flex items-center gap-4 flex-wrap">
              <canvas ref={donutRef} width={160} height={160} />
              <div className="flex flex-col gap-1.5">
                {CATS.map(c => (
                  <div key={c} className="flex items-center gap-1.5 text-[.78rem] text-slate-700">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: CCOL[c] }} />{c}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border-[1.5px] border-slate-100 flex-1 min-w-[220px]">
            <div className="font-bold text-[.95rem] text-slate-800">Meal Frequency This Week</div>
            <div className="text-[.8rem] text-slate-500 mb-4">จำนวนครั้งของแต่ละมื้ออาหารในสัปดาห์นี้</div>
            <div className="h-[180px]"><canvas ref={barRef} /></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border-[1.5px] border-slate-100">
          <div className="font-bold text-[.95rem] text-slate-800">Weekly Food Logging Activity</div>
          <div className="text-[.8rem] text-slate-500 mb-4">จำนวนครั้งที่บันทึกอาหารในแต่ละวันของสัปดาห์นี้</div>
          <canvas ref={lineRef} height={100} />
        </div>
      </div>
    </div>
  );
}