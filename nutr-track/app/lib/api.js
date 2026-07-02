import { auth } from "./firebase";

const API_BASE_URL = "http://localhost:5000/api";

// เก็บสถานะข้อมูลภายในสำหรับจำลอง Real-time updates ไปยัง UI
let entriesListeners = [];
let cachedEntries = [];
let hasFetched = false;

// ฟังก์ชันดึง Header สำหรับเรียก API พร้อมแนบ Firebase ID Token
async function getAuthHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };
  
  const user = auth.currentUser;
  if (user) {
    try {
      const token = await user.getIdToken(true);
      headers["Authorization"] = `Bearer ${token}`;
    } catch (error) {
      console.error("Error getting ID Token:", error);
    }
  } else {
    // ส่ง Token หลอกสำหรับโหมดทดสอบ (Demo Mode) ของ Backend
    headers["Authorization"] = `Bearer demo-token`;
  }
  return headers;
}

// ฟังก์ชันช่วยยิง API ดึงรายการอาหารล่าสุด
async function fetchEntriesFromServer() {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/entries`, { headers });
    if (!response.ok) throw new Error("Failed to fetch entries");
    
    cachedEntries = await response.json();
    hasFetched = true;
    notifyListeners();
  } catch (error) {
    console.error("Error fetching entries from API:", error);
  }
}

// ส่งสัญญาณอัปเดตข้อมูลอาหารไปยังผู้ฟัง (UI Components) ทั้งหมด
function notifyListeners() {
  entriesListeners.forEach((cb) => cb([...cachedEntries]));
}

// 1. READ: ติดตามการอัปเดตข้อมูลอาหาร (ทำตัวเลียนแบบ real-time ของ Firebase)
export function apiListenEntries(uid, callback) {
  entriesListeners.push(callback);
  
  // เรียกข้อมูลครั้งแรกจากเซิร์ฟเวอร์
  fetchEntriesFromServer();
  
  // ส่งคืนฟังก์ชันสำหรับกดยกเลิกการติดตาม (Unsubscribe)
  return () => {
    entriesListeners = entriesListeners.filter((cb) => cb !== callback);
  };
}

// 2. CREATE: เพิ่มอาหารใหม่ผ่าน API
export async function apiAddEntry(uid, entryData) {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/entries`, {
      method: "POST",
      headers,
      body: JSON.stringify(entryData),
    });
    if (!response.ok) throw new Error("Failed to add entry");
    
    const newEntry = await response.json();
    
    // อัปเดต Cache ในเครื่องทันที
    cachedEntries.unshift(newEntry);
    notifyListeners();
    
    return newEntry;
  } catch (error) {
    console.error("Error adding entry via API:", error);
    throw error;
  }
}

// 3. UPDATE: แก้ไขอาหารผ่าน API
export async function apiEditEntry(uid, entryId, updatedData) {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/entries/${entryId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(updatedData),
    });
    if (!response.ok) throw new Error("Failed to update entry");
    
    // อัปเดต Cache ในเครื่องทันที
    cachedEntries = cachedEntries.map((e) =>
      e.id === entryId ? { ...e, ...updatedData, updatedAt: Date.now() } : e
    );
    notifyListeners();
  } catch (error) {
    console.error("Error editing entry via API:", error);
    throw error;
  }
}

// 4. DELETE: ลบอาหารผ่าน API
export async function apiDeleteEntry(uid, entryId) {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/entries/${entryId}`, {
      method: "DELETE",
      headers,
    });
    if (!response.ok) throw new Error("Failed to delete entry");
    
    // อัปเดต Cache ในเครื่องทันที
    cachedEntries = cachedEntries.filter((e) => e.id !== entryId);
    notifyListeners();
  } catch (error) {
    console.error("Error deleting entry via API:", error);
    throw error;
  }
}

// 5. PROFILE: บันทึกโปรไฟล์ผู้ใช้ผ่าน API
export async function apiSaveProfile(name, email) {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: "POST",
      headers,
      body: JSON.stringify({ name, email }),
    });
    if (!response.ok) throw new Error("Failed to save profile");
    return await response.json();
  } catch (error) {
    console.error("Error saving profile via API:", error);
    throw error;
  }
}
