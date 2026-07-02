# 🥗 เอกสารสถาปัตยกรรมระบบ (Architecture Diagram) และคู่มือ API (API Specification)

**โครงการ**: NutriTrack (ระบบติดตามพฤติกรรมการรับประทานอาหารประจำวัน)

---

## 🏛️ 1. แผนภาพแสดงการเชื่อมต่อของระบบ (Component Architecture)

ระบบทำงานแยกส่วนกันอย่างชัดเจนแบบ **Three-Tier Architecture** โดยแบ่งออกเป็น 3 ส่วนหลัก ดังนี้:

```mermaid
graph TD
    %% Client Tier %%
    subgraph ClientSide ["💻 ส่วนของ Client (Port 3000)"]
        UI["หน้าจอเว็บ / Dashboard (Next.js)"]
        APIClient["API Client (app/lib/api.js)"]
        FirebaseAuthSDK["Firebase Auth Client SDK"]
        
        UI -->|กรอกข้อมูลอาหาร| APIClient
        UI -->|ล็อกอิน / สมัครสมาชิก| FirebaseAuthSDK
    end

    %% Application Server Tier %%
    subgraph ServerSide ["⚙️ ส่วนของ Server (Port 5000)"]
        Express["เซิร์ฟเวอร์ API (Express.js)"]
        AuthMiddleware["ตัวกรองสิทธิ์ (authenticateToken)"]
        
        Express --> AuthMiddleware
    end

    %% Database Tier %%
    subgraph DatabaseSide ["☁️ ส่วนของ Cloud Services (Firebase)"]
        FirebaseAuthService[(Firebase Auth Service)]
        FirebaseDB[(Firebase Realtime Database)]
    end

    %% Connections %%
    FirebaseAuthSDK -->|ยืนยันตัวตน| FirebaseAuthService
    APIClient -->|ส่งคำขอ HTTP POST/GET + JWT Token| Express
    AuthMiddleware -->|ตรวจสอบ Token ผ่าน Admin SDK| FirebaseAuthService
    Express -->|อ่าน/เขียนข้อมูลอาหารประจำ UID| FirebaseDB

    %% Styling %%
    style ClientSide fill:#f0fdf4,stroke:#16a34a,stroke-width:2px;
    style ServerSide fill:#eff6ff,stroke:#2563eb,stroke-width:2px;
    style DatabaseSide fill:#fff7ed,stroke:#ea580c,stroke-width:2px;
    style UI fill:#ffffff,stroke:#16a34a;
    style Express fill:#ffffff,stroke:#2563eb;
    style FirebaseDB fill:#ffffff,stroke:#ea580c;
```

### 🔄 ขั้นตอนการไหลของข้อมูล (Data Flow Lifecycle)

เมื่อมีการใช้งานหน้าเว็บเพื่อบันทึกมื้ออาหาร ข้อมูลจะวิ่งตามเส้นทางดังนี้:

```mermaid
sequenceDiagram
    autonumber
    actor User as ผู้ใช้งาน
    participant FE as หน้าจอเว็บ (Next.js)
    participant BE as เซิร์ฟเวอร์ API (Express.js)
    participant FB_Auth as Firebase Auth (คลาวด์)
    participant FB_DB as Firebase Realtime DB (คลาวด์)

    User->>FE: 1. ล็อกอินเข้าใช้งานระบบ
    FE->>FB_Auth: 2. ตรวจสอบสิทธิ์ผ่าน Client SDK
    FB_Auth-->>FE: 3. ส่ง JWT (ID Token) กลับมาเก็บที่เว็บ
    User->>FE: 4. กดบันทึกรายการอาหารใหม่
    FE->>BE: 5. ส่ง Request (POST /api/entries) พร้อมแนบ Token ใน Header
    Note over BE: ตรวจสอบความถูกต้องของ Token ก่อนทำงาน
    BE->>FB_Auth: 6. ตรวจสอบผ่าน Firebase Admin SDK
    FB_Auth-->>BE: 7. ผลลัพธ์ผ่าน (ได้ UID ของผู้ใช้รายนั้น)
    BE->>FB_DB: 8. บันทึกข้อมูลลงฐานข้อมูลประจำ UID นั้นๆ
    FB_DB-->>BE: 9. ยืนยันการบันทึกสำเร็จ
    BE-->>FE: 10. ตอบกลับหน้าเว็บด้วยรหัส HTTP 201 (Created)
    FE-->>User: 11. แสดงหน้าจออัปเดตข้อมูลอาหารและกราฟทันที
```

---

## 📝 2. คู่มือรายละเอียด API (API Specification)

เซิร์ฟเวอร์ API หลังบ้าน (รันอยู่ที่พอร์ต `http://localhost:5000`) ให้บริการ endpoints ทั้งหมดดังนี้:

### ข้อมูลเบื้องต้นที่ใช้ร่วมกัน (Common Parameters)
*   **Base URL**: `http://localhost:5000`
*   **Content-Type**: `application/json`
*   **การยืนยันตัวตน (Authentication)**: จำเป็นต้องส่ง **Firebase JWT Token** แนบไปใน HTTP Header ทุกครั้ง (ยกเว้น API ตรวจสอบสถานะระบบ)
    ```http
    Authorization: Bearer <FIREBASE_ID_TOKEN>
    ```

---

### 🟢 1. ตรวจสอบสถานะเซิร์ฟเวอร์ (Health Check)
ใช้สำหรับตรวจสอบการทำงานของเซิร์ฟเวอร์หลังบ้านว่าปกติหรือไม่

*   **HTTP Method**: `GET`
*   **Path**: `/`
*   **การยืนยันตัวตน (Auth Required)**: ❌ ไม่ต้องแนบ Token
*   **ผลลัพธ์ตอบกลับสำเร็จ (Response - 200 OK)**:
    ```json
    {
      "status": "online",
      "mode": "firebase-production",
      "message": "🥦 NutriTrack API Server is running!"
    }
    ```

---

### 🟢 2. ดึงรายการอาหารทั้งหมด (Get All Entries)
ดึงรายการบันทึกอาหารทั้งหมดของบัญชีผู้ใช้ที่ล็อกอินอยู่ โดยจะเรียงลำดับจากวันที่ล่าสุดขึ้นก่อน

*   **HTTP Method**: `GET`
*   **Path**: `/api/entries`
*   **การยืนยันตัวตน (Auth Required)**: ✅ ต้องแนบ Token
*   **ผลลัพธ์ตอบกลับสำเร็จ (Response - 200 OK)**:
    ```json
    [
      {
        "id": "-Ot1A2b3c4d5e6f7g8h9",
        "date": "2026-06-28",
        "meal": "Breakfast",
        "category": "ข้าว-แป้ง",
        "food": "ข้าวต้มหมูสับ",
        "notes": "กินตอนเช้า อร่อยมาก",
        "createdAt": 1782672000000
      },
      {
        "id": "-Ot1X9y8z7w6v5u4t3s2",
        "date": "2026-06-28",
        "meal": "Lunch",
        "category": "เนื้อสัตว์",
        "food": "อกไก่ย่างเกลือ",
        "notes": "โปรตีนเน้นๆ หลังออกกำลังกาย",
        "createdAt": 1782675600000
      }
    ]
    ```

---

### 🟢 3. บันทึกข้อมูลอาหารใหม่ (Create Entry)
ส่งข้อมูลอาหารใหม่ที่ผู้ใช้รับประทานเข้าไปบันทึกเก็บในฐานข้อมูล

*   **HTTP Method**: `POST`
*   **Path**: `/api/entries`
*   **การยืนยันตัวตน (Auth Required)**: ✅ ต้องแนบ Token
*   **โครงสร้าง Request Body**:
    | ชื่อฟิลด์ (Key) | ประเภท (Type) | คำอธิบาย (Description) | ตัวอย่าง (Example) |
    | :--- | :--- | :--- | :--- |
    | `date` | String | วันที่บันทึกอาหาร (รูปแบบ YYYY-MM-DD) | `"2026-06-28"` |
    | `meal` | String | มื้ออาหาร: `Breakfast`, `Lunch`, `Dinner` หรือ `Snack` | `"Dinner"` |
    | `category` | String | หมวดหมู่อาหารหลัก (เช่น `ข้าว-แป้ง`, `เนื้อสัตว์`, `ผัก`, `ผลไม้`) | `"ผัก"` |
    | `food` | String | ชื่อเมนูอาหารที่รับประทาน | `"สลัดผักอกไก่"` |
    | `notes` | String | (ใส่หรือไม่ก็ได้) บันทึกข้อความเพิ่มเติม | `"ใส่น้ำสลัดงาญี่ปุ่น"` |

    *ตัวอย่าง Request Body:*
    ```json
    {
      "date": "2026-06-28",
      "meal": "Dinner",
      "category": "ผัก",
      "food": "สลัดผักอกไก่",
      "notes": "ใส่น้ำสลัดงาญี่ปุ่น"
    }
    ```

*   **ผลลัพธ์ตอบกลับสำเร็จ (Response - 201 Created)**:
    ```json
    {
      "id": "-Ot1M5n6o7p8q9r0s1t2",
      "date": "2026-06-28",
      "meal": "Dinner",
      "category": "ผัก",
      "food": "สลัดผักอกไก่",
      "notes": "ใส่น้ำสลัดงาญี่ปุ่น",
      "createdAt": 1782682800000
    }
    ```

---

### 🟢 4. แก้ไขข้อมูลอาหารเดิม (Update Entry)
อัปเดตข้อมูลอาหารที่บันทึกไปแล้วตามรหัสไอดีอาหาร (`id`) ที่ระบุ

*   **HTTP Method**: `PUT`
*   **Path**: `/api/entries/:id` (เช่น `/api/entries/-Ot1M5n6o7p8q9r0s1t2`)
*   **การยืนยันตัวตน (Auth Required)**: ✅ ต้องแนบ Token
*   **โครงสร้างของข้อมูลที่ต้องการแก้ไข (Request Body)**:
    ```json
    {
      "food": "สลัดผักอกไก่พิเศษไข่ต้ม",
      "notes": "เพิ่มไข่ต้ม 1 ฟองเพื่อเพิ่มโปรตีน"
    }
    ```
*   **ผลลัพธ์ตอบกลับสำเร็จ (Response - 200 OK)**:
    ```json
    {
      "message": "Entry updated successfully"
    }
    ```

---

### 🟢 5. ลบข้อมูลอาหาร (Delete Entry)
ลบประวัติเมนูอาหารออกจากระบบอย่างถาวรตามรหัสไอดีอาหาร (`id`) ที่ระบุ

*   **HTTP Method**: `DELETE`
*   **Path**: `/api/entries/:id` (เช่น `/api/entries/-Ot1M5n6o7p8q9r0s1t2`)
*   **การยืนยันตัวตน (Auth Required)**: ✅ ต้องแนบ Token
*   **ผลลัพธ์ตอบกลับสำเร็จ (Response - 200 OK)**:
    ```json
    {
      "message": "Entry deleted successfully"
    }
    ```

---

### 🟢 6. บันทึกและแก้ไขโปรไฟล์ผู้ใช้ (Save User Profile)
บันทึกหรือแก้ไขข้อมูลพื้นฐานของผู้ใช้อันได้แก่ ชื่อ-นามสกุล และ อีเมล

*   **HTTP Method**: `POST`
*   **Path**: `/api/profile`
*   **การยืนยันตัวตน (Auth Required)**: ✅ ต้องแนบ Token
*   **โครงสร้าง Request Body**:
    ```json
    {
      "name": "Natthanicha Hinhan",
      "email": "natthanicha@email.com"
    }
    ```
*   **ผลลัพธ์ตอบกลับสำเร็จ (Response - 200 OK)**:
    ```json
    {
      "message": "Profile created/updated successfully"
    }
    ```
