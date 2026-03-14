import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { ref, set, update } from "firebase/database";
import { auth, db } from "./firebase";

// Sign Up พร้อมบันทึกชื่อโปรไฟล์
export async function signUp(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });

  // สร้าง Profile แรกเริ่มในฐานข้อมูล
  await set(ref(db, `users/${cred.user.uid}/profile`), { name, email });
  return cred.user;
}

// Sign In 
export const signIn = async (email, password) => {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
};

// Log Out กลับไปหน้า Login
export const logOut = async () => await signOut(auth);
