import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { ref, set, update } from "firebase/database";
import { auth, db } from "./firebase";
import { apiSaveProfile } from "./api";
import { USE_BACKEND_API } from "./NutriItems";

// Sign Up พร้อมบันทึกชื่อโปรไฟล์
export async function signUp(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });

  if (USE_BACKEND_API) {
    // บันทึกผ่าน Backend API
    await apiSaveProfile(name, email);
  } else {
    // สร้าง Profile แรกเริ่มในฐานข้อมูลโดยตรง
    await set(ref(db, `users/${cred.user.uid}/profile`), { name, email });
  }
  return cred.user;
}

// Sign In 
export const signIn = async (email, password) => {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
};

// Log Out กลับไปหน้า Login
export const logOut = async () => await signOut(auth);
