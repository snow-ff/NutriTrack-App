# 🥗 NutriTrack (Mini Project Year 2)
ระบบติดตามพฤติกรรมการรับประทานอาหารประจำวัน บันทึกมื้ออาหาร สถิติ และวิเคราะห์โภชนาการ

---

## 📂 โครงสร้างโปรเจกต์ (Project Structure)
โปรเจกต์นี้ได้รับการจัดระเบียบใหม่เป็นระบบ **Monorepo (npm Workspaces)** เพื่อให้แบ่งแยกหน้าที่ระหว่าง **Frontend** และ **Backend** ได้ชัดเจน และควบคุมจากจุดเดียวได้ง่ายขึ้น

| โฟลเดอร์ / ไฟล์ | ส่วนงาน (Component) | เทคโนโลยีหลัก | หน้าที่และการทำงาน |
| :--- | :--- | :--- | :--- |
| **`nutr-track/`** | **Frontend** | Next.js (React 19), Tailwind CSS, Chart.js | ส่วนหน้าจอผู้ใช้งาน (UI), หน้า Dashboard แสดงสถิติกราฟ, จัดการ State, และรับค่าจากผู้ใช้ |
| **`backend/`** | **Backend** | Express.js, Firebase Admin SDK | เซิร์ฟเวอร์ให้บริการ REST API (Port 5000), ระบบดึงข้อมูล/จัดการฐานข้อมูลแบบหลังบ้าน, ระบบจำลองข้อมูล (Demo Mode) |
| **`package.json`** | **Root Manager** | npm Workspaces | ควบคุมการติดตั้งไลบรารีของทุกโปรเจกต์ และสั่งรันเซิร์ฟเวอร์พร้อมกัน |
| **`start.bat`** | **Launcher** | Batch Script | ตัวช่วยรันโปรเจกต์ด่วนสำหรับผู้ใช้งานบน Windows |

---

## 🔄 สถาปัตยกรรมการทำงาน (Architecture & Data Flow)
ระบบปัจจุบันได้รับการออกแบบโครงสร้างแบบ **Three-Tier Architecture** โดยให้ Frontend เรียกใช้งานฐานข้อมูลผ่าน Backend Server เสมอ เพื่อความเป็นระบบระเบียบและความปลอดภัยในการเข้าถึงข้อมูล:

```mermaid
graph TD
    subgraph Frontend [Next.js Client (Port 3000)]
        UI[User Interface / React] -->|HTTP Request / Bearer Token| APIClient[app/lib/api.js]
    end

    subgraph Backend [Express Server (Port 5000)]
        APIClient -->|HTTP GET/POST/PUT/DELETE| Express[server.js / Express]
        Express -->|Authenticate Token| AuthMiddleware[authenticateToken]
    end

    subgraph Cloud [Firebase Services]
        AuthMiddleware -->|Validate JWT Token| FirebaseAdminAuth[(Firebase Admin Auth)]
        Express -->|Read/Write Database| FirebaseAdminDB[(Firebase Realtime Database)]
    end
```

---

## 🚀 วิธีการใช้งานและการรันระบบ

### 1. ติดตั้ง Dependencies (ทำครั้งแรกครั้งเดียว)
เปิด Terminal ที่โฟลเดอร์หลัก (Root Directory) แล้วพิมพ์คำสั่ง:
```bash
npm install
```
*(คำสั่งนี้จะติดตั้ง Dependencies ทั้งหมด ทั้งในตัว root, backend, และ nutr-track ให้อัตโนมัติด้วยคุณสมบัติ npm Workspaces)*

### 2. สั่งรันระบบ (Startup)
คุณสามารถเลือกใช้วิธีใดวิธีหนึ่งด้านล่างนี้ได้ตามสะดวก:

#### วิธีที่ A: ใช้ตัวรันด่วน (start.bat)
ดับเบิลคลิกไฟล์ **`start.bat`** ที่โฟลเดอร์หลัก จะมีตัวเลือกให้คุณเลือก:
- **กด `1`**: เพื่อรันทั้งคู่ในหน้าจอ Terminal เดียวกัน
- **กด `2`**: เพื่อรันแยกหน้าต่างของ Frontend และ Backend (แนะนำ)

#### วิธีที่ B: ใช้คำสั่ง npm (ใน Terminal)
รันคำสั่งที่โฟลเดอร์หลัก:
* **รันทั้งคู่พร้อมกัน (ทั้งคู่):** `npm run dev`
* **รันเฉพาะ Frontend (Port 3000):** `npm run dev:frontend`
* **รันเฉพาะ Backend (Port 5000):** `npm run dev:backend`