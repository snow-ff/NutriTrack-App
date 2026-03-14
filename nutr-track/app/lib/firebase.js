import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

// รหัสผ่านและกุญแจสำหรับใช้ไขเข้าฐานข้อมูล Firebase ของเรา
const firebaseConfig = {
  apiKey: "AIzaSyAbkCj6leV4Z1AHoc0CupYVFKWmD25nsBg",
  authDomain: "mini-project-nutr.firebaseapp.com",
  projectId: "mini-project-nutr",
  databaseURL: "https://mini-project-nutr-default-rtdb.asia-southeast1.firebasedatabase.app/", /*url มาจาก realtime database*/
  storageBucket: "mini-project-nutr.firebasestorage.app",
  messagingSenderId: "1036290592921",
  appId: "1:1036290592921:web:197253ebc602b5ce3b6808"
};
const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);
export const auth = getAuth(app);
