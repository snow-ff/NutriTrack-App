import { ref, push, update, remove, onValue, off } from "firebase/database";
import { db } from "./firebase";
import { apiListenEntries, apiAddEntry, apiEditEntry, apiDeleteEntry } from "./api";

// ⚙️ สวิตช์สลับโหมดการดึงข้อมูล:
// - false = ดึงข้อมูลโดยตรงผ่าน Firebase Client SDK (โหมดปกติ - ทำงานแบบ Serverless)
// - true  = ดึงข้อมูลผ่าน Express API Backend Server (Port 5000)
export const USE_BACKEND_API = true;

// ส่วนอ้างอิงตำแหน่งในฐานข้อมูล (ใช้กรณี USE_BACKEND_API = false)
const entriesRef = (uid) => ref(db, `users/${uid}/entries`);
const entryRef = (uid, entryId) => ref(db, `users/${uid}/entries/${entryId}`);

//CREATE: เพิ่มข้อมูลใหม่
// ฟังก์ชันบันทึกข้อมูลอาหารใหม่ลง Firebase พร้อมเก็บเวลาที่บันทึก (createdAt) ไว้เป็นตัวช่วยเรียงลำดับ
export async function addEntry(uid, entryData) {
  if (USE_BACKEND_API) {
    return await apiAddEntry(uid, entryData);
  }

  const newEntry = {
    ...entryData,
    createdAt: Date.now(),
  };
  await push(entriesRef(uid), newEntry);
}

// READ: ดึงข้อมูลแบบ Real-time (หัวใจของกราฟและตาราง)
// ฟังก์ชันคอยเฝ้าดูข้อมูลใหม่จากฐานข้อมูล และจัดการเรียงลำดับใหม่ล่าสุดให้อยู่ข้างบนเสมอ
export function listenEntries(uid, callback) {
  if (USE_BACKEND_API) {
    return apiListenEntries(uid, callback);
  }

  const dbRef = entriesRef(uid);
  onValue(dbRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) {
      callback([]);
      return;
    }
    // แปลง Object จาก Firebase เป็น Array เพื่อให้จัดการง่ายในหน้าเว็บ
    const list = Object.entries(data).map(([id, val]) => ({
      id,
      ...val,
    }));
    // เรียงลำดับ: เอาของใหม่ขึ้นก่อน
    list.sort((a, b) => {
      if (a.date === b.date) {
        return b.createdAt - a.createdAt;
      } else {
        return new Date(b.date) - new Date(a.date);
      }
    });
    callback(list);
  });

  return () => off(dbRef); 
}

// UPDATE + DELETE: แก้ไขและลบ
// ฟังก์ชันอัปเดตข้อมูลอาหาร โดยแอบประทับเวลาที่อัปเดต (updatedAt) ไปด้วย
export const editEntry = async (uid, entryId, updatedData) => {
  if (USE_BACKEND_API) {
    return await apiEditEntry(uid, entryId, updatedData);
  }
  await update(entryRef(uid, entryId), { ...updatedData, updatedAt: Date.now() });
};

// ฟังก์ชันระเบิดทิ้งข้อมูลอาหารตามรหัส (entryId) จากฐานข้อมูล
export const deleteEntry = async (uid, entryId) => {
  if (USE_BACKEND_API) {
    return await apiDeleteEntry(uid, entryId);
  }
  await remove(entryRef(uid, entryId));
};