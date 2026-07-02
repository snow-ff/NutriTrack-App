import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so the Next.js frontend (port 3000) can talk to us
app.use(cors());
app.use(express.json());

// Path to Firebase Service Account Key
const serviceAccountPath = path.join(__dirname, "serviceAccountKey.json");

let db = null;
let isDemoMode = false;

// In-Memory Mock Database for Demo Mode (fallback if Firebase config is missing)
let mockEntries = [
  { id: "mock-1", date: "2026-06-28", meal: "Breakfast", category: "ข้าว-แป้ง", food: "ข้าวต้มหมูสับ", notes: "กินตอนเช้า อร่อยมาก", createdAt: Date.now() - 7200000 },
  { id: "mock-2", date: "2026-06-28", meal: "Lunch", category: "เนื้อสัตว์", food: "อกไก่ย่างเกลือ", notes: "โปรตีนเน้นๆ หลังออกกำลังกาย", createdAt: Date.now() - 3600000 },
  { id: "mock-3", date: "2026-06-28", meal: "Snack", category: "ผลไม้", food: "แอปเปิ้ลเขียว 1 ลูก", notes: "กินแก้หิวตอนบ่าย", createdAt: Date.now() }
];

if (fs.existsSync(serviceAccountPath)) {
  try {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: "https://mini-project-nutr-default-rtdb.asia-southeast1.firebasedatabase.app/"
    });
    db = admin.database();
    console.log("🔥 Firebase Admin SDK initialized successfully.");
  } catch (error) {
    console.error("❌ Failed to parse or initialize Firebase Admin SDK. Switching to Demo Mode.", error);
    isDemoMode = true;
  }
} else {
  isDemoMode = true;
  console.log("==================================================");
  console.log("⚠️  WARNING: serviceAccountKey.json NOT FOUND!");
  console.log("Running in DEMO MODE with in-memory mock data.");
  console.log("To connect your real Firebase database, please download serviceAccountKey.json");
  console.log("and save it as 'backend/serviceAccountKey.json'");
  console.log("==================================================");
}

// Middleware: Authenticate Request using Firebase ID Token
const authenticateToken = async (req, res, next) => {
  // If we are in Demo Mode, bypass Firebase token check and use a mock user
  if (isDemoMode) {
    req.user = { uid: "demo-user-id", email: "demo@nutritrack.com" };
    return next();
  }

  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Unauthorized: No token provided" });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error("Token verification failed:", error);
    return res.status(403).json({ error: "Forbidden: Invalid token" });
  }
};

// 1. GET ALL ENTRIES
app.get("/api/entries", authenticateToken, async (req, res) => {
  if (isDemoMode) {
    // Return mock data
    return res.json(mockEntries);
  }

  const uid = req.user.uid;
  try {
    const entriesRef = db.ref(`users/${uid}/entries`);
    const snapshot = await entriesRef.once("value");
    const data = snapshot.val();
    
    if (!data) {
      return res.json([]);
    }

    const list = Object.entries(data).map(([id, val]) => ({
      id,
      ...val,
    }));

    list.sort((a, b) => {
      if (a.date === b.date) {
        return b.createdAt - a.createdAt;
      } else {
        return new Date(b.date) - new Date(a.date);
      }
    });

    res.json(list);
  } catch (error) {
    console.error("Error fetching entries:", error);
    res.status(500).json({ error: "Failed to fetch entries" });
  }
});

// 2. CREATE A NEW ENTRY
app.post("/api/entries", authenticateToken, async (req, res) => {
  const entryData = req.body;

  if (isDemoMode) {
    const newEntry = {
      id: "mock-" + Math.random().toString(36).substr(2, 9),
      ...entryData,
      createdAt: Date.now()
    };
    mockEntries.unshift(newEntry); // Add to the beginning of the list
    return res.status(201).json(newEntry);
  }

  const uid = req.user.uid;
  try {
    const entriesRef = db.ref(`users/${uid}/entries`);
    const newEntryRef = entriesRef.push();
    const newEntry = {
      ...entryData,
      createdAt: Date.now(),
    };
    
    await newEntryRef.set(newEntry);
    res.status(201).json({ id: newEntryRef.key, ...newEntry });
  } catch (error) {
    console.error("Error creating entry:", error);
    res.status(500).json({ error: "Failed to create entry" });
  }
});

// 3. EDIT AN ENTRY
app.put("/api/entries/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;

  if (isDemoMode) {
    mockEntries = mockEntries.map(e => e.id === id ? { ...e, ...updatedData, updatedAt: Date.now() } : e);
    return res.json({ message: "Mock Entry updated successfully" });
  }

  const uid = req.user.uid;
  try {
    const entryRef = db.ref(`users/${uid}/entries/${id}`);
    await entryRef.update({
      ...updatedData,
      updatedAt: Date.now(),
    });
    res.json({ message: "Entry updated successfully" });
  } catch (error) {
    console.error("Error updating entry:", error);
    res.status(500).json({ error: "Failed to update entry" });
  }
});

// 4. DELETE AN ENTRY
app.delete("/api/entries/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;

  if (isDemoMode) {
    mockEntries = mockEntries.filter(e => e.id !== id);
    return res.json({ message: "Mock Entry deleted successfully" });
  }

  const uid = req.user.uid;
  try {
    const entryRef = db.ref(`users/${uid}/entries/${id}`);
    await entryRef.remove();
    res.json({ message: "Entry deleted successfully" });
  } catch (error) {
    console.error("Error deleting entry:", error);
    res.status(500).json({ error: "Failed to delete entry" });
  }
});

// 5. CREATE OR UPDATE USER PROFILE
app.post("/api/profile", authenticateToken, async (req, res) => {
  if (isDemoMode) {
    return res.json({ message: "Mock profile created successfully" });
  }

  const uid = req.user.uid;
  const { name, email } = req.body;
  try {
    const profileRef = db.ref(`users/${uid}/profile`);
    await profileRef.set({ name, email });
    res.json({ message: "Profile created/updated successfully" });
  } catch (error) {
    console.error("Error creating profile:", error);
    res.status(500).json({ error: "Failed to create profile" });
  }
});

// Root check endpoint
app.get("/", (req, res) => {
  res.json({
    status: "online",
    mode: isDemoMode ? "demo" : "firebase-production",
    message: "🥦 NutriTrack API Server is running!"
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
