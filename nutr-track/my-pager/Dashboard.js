"use client";
import { useState, useEffect, useRef } from "react";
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

// ฟังก์ชันช่วยจัดการวันที่แบบ Local Time ป้องกันการเลื่อนของ Timezone
function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getWeekRangeFromDate(dateStr) {
  const target = parseLocalDate(dateStr);
  const day = target.getDay();
  const mon = new Date(target);
  mon.setDate(target.getDate() - (day === 0 ? 6 : day - 1));
  mon.setHours(0, 0, 0, 0);
  
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  sun.setHours(23, 59, 59, 999);
  
  return { mon, sun };
}

function formatSelectedDate(dateStr) {
  if (!dateStr) return "";
  const d = parseLocalDate(dateStr);
  const monthsTH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  return `${d.getDate()} ${monthsTH[d.getMonth()]} ${d.getFullYear()}`;
}

function formatWeekRange(mon, sun) {
  const monthsTH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  
  const d1 = mon.getDate();
  const m1 = monthsTH[mon.getMonth()];
  
  const d2 = sun.getDate();
  const m2 = monthsTH[sun.getMonth()];
  const y2 = sun.getFullYear();
  
  if (mon.getFullYear() === sun.getFullYear()) {
    if (mon.getMonth() === sun.getMonth()) {
      return `${d1} - ${d2} ${m1} ${y2}`;
    }
    return `${d1} ${m1} - ${d2} ${m2} ${y2}`;
  }
  return `${d1} ${m1} ${mon.getFullYear()} - ${d2} ${m2} ${y2}`;
}

function getWeekEntriesFromDate(entries, dateStr) {
  const { mon, sun } = getWeekRangeFromDate(dateStr);
  return entries.filter(e => {
    const d = parseLocalDate(e.date);
    return d >= mon && d <= sun;
  });
}

// ฟังก์ชันสำหรับจัดเตรียมหน้าตาวันที่ในปฏิทินที่สร้างเอง
function getCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const startDayOfWeek = firstDay.getDay();
  const dayShift = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1; // อิงวันจันทร์เป็นหลัก

  const days = [];
  const prevMonthLast = new Date(year, month, 0).getDate();
  for (let i = dayShift - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month - 1, prevMonthLast - i),
      isCurrentMonth: false
    });
  }

  const lastDay = new Date(year, month + 1, 0).getDate();
  for (let i = 1; i <= lastDay; i++) {
    days.push({
      date: new Date(year, month, i),
      isCurrentMonth: true
    });
  }

  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push({
      date: new Date(year, month + 1, i),
      isCurrentMonth: false
    });
  }

  return days;
}

function formatMonthYear(date) {
  const monthsTH = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];
  return `${monthsTH[date.getMonth()]} ${date.getFullYear()}`;
}

function toDateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

// หน้าเว็บ 
export default function Dashboard({ entries }) {
  const getTodayString = () => {
    const now = new Date();
    return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  };

  const todayString = getTodayString();
  const [selectedDate, setSelectedDate] = useState(todayString);
  
  // States สำหรับ Custom Calendar
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const donutRef = useRef(null);
  const barRef = useRef(null);
  const lineRef = useRef(null);
  const charts = useRef({});
  const calendarRef = useRef(null);

  // ปิดปฏิทินเมื่อคลิกด้านนอก
  useEffect(() => {
    function handleClickOutside(event) {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setShowCalendar(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // สร้างเซ็ตของวันที่เคยบันทึกเพื่อนำมาเช็คอย่างรวดเร็วเพื่อสร้างจุดแดง
  const loggedDates = new Set(entries.map(e => e.date));

  const changeMonth = (offset) => {
    setCalendarMonth(prev => {
      const d = new Date(prev);
      d.setMonth(prev.getMonth() + offset);
      return d;
    });
  };

  const calendarDays = getCalendarDays(calendarMonth.getFullYear(), calendarMonth.getMonth());

  // LOGIC สร้างกราฟโดยใช้ Chart.js (งดแตะ)
  useEffect(() => {
    Object.values(charts.current).forEach(c => { 
      try { c.destroy(); } 
      catch (e) { } });
    charts.current = {};
    waitForChart((Chart) => {
      // ข้อมูลเฉพาะสัปดาห์ที่เลือก
      const weekEntries = getWeekEntriesFromDate(entries, selectedDate);

      // หมวดหมู่อาหาร-กราฟโดนัท
      const dist = {}; CATS.forEach(c => (dist[c] = 0));
      weekEntries.forEach(e => { 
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
      weekEntries.forEach(e => { 
        if (mfreq[e.meal] !== undefined) mfreq[e.meal]++; });
      if (barRef.current) charts.current.bar = new Chart(barRef.current, {
        type: "bar",
        data: { labels: Object.keys(mfreq), datasets: [{ data: Object.values(mfreq), backgroundColor: ["#6EE7B7", "#93C5FD", "#C4B5FD", "#FCA5A5"], borderRadius: 10, borderSkipped: false }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: "#f1f5f9" } }, x: { grid: { display: false } } } },
      });
      
      // วันในสัปดาห์-กราฟเส้น
      const { mon } = getWeekRangeFromDate(selectedDate);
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
        data: { 
          labels: DAYS, 
          datasets: [{ 
            data: counts, 
            borderColor: "#10B981", 
            backgroundColor: "rgba(16,185,129,.08)", 
            fill: true, 
            tension: 0.3, 
            pointBackgroundColor: counts.map((n, i) => n > 0 ? DAY_COLORS[i] : "#CBD5E1"), 
            pointBorderColor: "#fff", 
            pointBorderWidth: 2, 
            pointRadius: 7, 
            pointHoverRadius: 10 
          }] 
        },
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
  }, [entries, selectedDate]);

  // UI/ตกแต่ง ของกราฟและกล่องสถิติได้ที่นี่
  const { mon, sun } = getWeekRangeFromDate(selectedDate);
  const currentWeekRange = getWeekRangeFromDate(todayString);
  const isCurrentWeek = currentWeekRange.mon.getTime() === mon.getTime();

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
            <div className="font-bold text-[.95rem] text-slate-800">
              {isCurrentWeek ? "Category Distribution This Week" : "Category Distribution"}
            </div>
            <div className="text-[.8rem] text-slate-500 mb-4">
              {isCurrentWeek ? "สัดส่วนหมวดหมู่อาหารในสัปดาห์นี้" : "สัดส่วนหมวดหมู่อาหารในสัปดาห์ที่เลือก"}
            </div>
            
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
            <div className="font-bold text-[.95rem] text-slate-800">
              {isCurrentWeek ? "Meal Frequency This Week" : "Meal Frequency"}
            </div>
            <div className="text-[.8rem] text-slate-500 mb-4">
              {isCurrentWeek ? "จำนวนครั้งของแต่ละมื้ออาหารในสัปดาห์นี้" : "จำนวนครั้งของแต่ละมื้ออาหารในสัปดาห์ที่เลือก"}
            </div>
            <div className="h-[180px]"><canvas ref={barRef} /></div>
          </div>
        </div>
        
        {/* การ์ดแสดงกราฟเส้นบันทึกอาหารรายสัปดาห์ */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border-[1.5px] border-slate-100">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
            <div>
              <div className="font-bold text-[.95rem] text-slate-800">
                {isCurrentWeek ? "Weekly Food Logging Activity" : "Food Logging Activity"}
              </div>
              <div className="text-[.8rem] text-slate-500 mt-1">
                {isCurrentWeek ? "จำนวนครั้งที่บันทึกอาหารในแต่ละวันของสัปดาห์นี้" : `ช่วงสัปดาห์ที่เลือก: ${formatWeekRange(mon, sun)}`}
              </div>
            </div>

            {/* ปุ่มเลือกวันที่และป๊อปอัปปฏิทินที่สร้างขึ้นเอง */}
            <div className="flex items-center gap-3 flex-wrap relative" ref={calendarRef}>
              <button 
                type="button"
                onClick={() => {
                  setShowCalendar(!showCalendar);
                  if (!showCalendar && selectedDate) {
                    setCalendarMonth(parseLocalDate(selectedDate));
                  }
                }}
                className="flex items-center gap-2 bg-white text-slate-600 hover:text-green-700 border-[1.5px] border-slate-300 hover:border-green-500 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all shadow-sm cursor-pointer group"
              >
                <FontAwesomeIcon icon={faCalendarDay} className="text-green-600 text-sm group-hover:scale-110 transition-transform" />
                <span>วันที่: {formatSelectedDate(selectedDate)}</span>
              </button>

              {/* ส่วนแสดงผลป๊อปอัปปฏิทิน */}
              {showCalendar && (
                <div className="absolute right-0 top-full mt-2 bg-white border-[1.5px] border-slate-200 rounded-2xl shadow-xl p-4 z-50 w-[280px]">
                  {/* ส่วนหัวนำทางปฏิทิน (เลือกเดือน/ปี) */}
                  <div className="flex justify-between items-center mb-3">
                    <button 
                      type="button"
                      onClick={() => changeMonth(-1)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 font-bold transition-all cursor-pointer"
                    >
                      ‹
                    </button>
                    <span className="text-xs font-bold text-slate-800">
                      {formatMonthYear(calendarMonth)}
                    </span>
                    <button 
                      type="button"
                      onClick={() => changeMonth(1)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 font-bold transition-all cursor-pointer"
                    >
                      ›
                    </button>
                  </div>

                  {/* แถบแสดงชื่อวันจันทร์-อาทิตย์ */}
                  <div className="grid grid-cols-7 gap-1 text-center mb-1 text-[10px] font-bold text-slate-400">
                    {["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"].map(d => (
                      <div key={d} className="h-6 flex items-center justify-center">{d}</div>
                    ))}
                  </div>

                  {/* ตารางวันต่างๆ ในเดือน */}
                  <div className="grid grid-cols-7 gap-1 text-center text-xs">
                    {calendarDays.map((day, idx) => {
                      const dateKey = toDateKey(day.date);
                      const isSelected = selectedDate === dateKey;
                      const isToday = todayString === dateKey;
                      const hasEntry = loggedDates.has(dateKey);
                      
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSelectedDate(dateKey);
                            setShowCalendar(false);
                          }}
                          className={`h-8 flex flex-col items-center justify-center rounded-lg relative cursor-pointer transition-all
                            ${!day.isCurrentMonth ? "text-slate-300" : "text-slate-700 hover:bg-green-50"}
                            ${isSelected ? "bg-green-700 hover:bg-green-800 text-white font-bold" : ""}
                            ${isToday && !isSelected ? "border border-green-500 font-bold" : ""}
                          `}
                        >
                          <span>{day.date.getDate()}</span>
                          {/* แสดงจุดกลมสีแดงถ้าวันนั้นมีข้อมูลประวัติบันทึก */}
                          {hasEntry && (
                            <span className={`w-1 h-1 rounded-full absolute bottom-1 
                              ${isSelected ? "bg-white" : "bg-[#EF4444]"}
                            `} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ปุ่มย้อนกลับมาสัปดาห์ปัจจุบัน (วันนี้) */}
              {selectedDate !== todayString && (
                <button 
                  onClick={() => setSelectedDate(todayString)}
                  className="px-3 py-1 text-xs font-bold text-green-700 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 cursor-pointer transition-all active:scale-95"
                >
                  วันนี้
                </button>
              )}
            </div>
          </div>
          <canvas ref={lineRef} height={100} />
        </div>
      </div>
    </div>
  );
}