import type { Metadata } from "next";
import "./globals.css";

// ข้อมูลตัวหนังสือบนแท็บ
export const metadata: Metadata = {
  title: "NutriTrack",
  // แปลงอิโมจิ 🥗 ให้เป็น SVG Data URL เพื่อให้เบราว์เซอร์แสดงผลเป็นไอคอนบนแท็บได้ถูกต้อง
  icons: "🥗",
  description: "Nutrition Behavior Monitoring System",
};

// กรอบนอกสุดของหน้าเว็บ ควบคุมโครงสร้างหลัก
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* ฟอนต์ Prompt */}
        <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        {/* เตรียม Chart.js สำหรับหน้า Dashboard ตามที่เรียนใน Lab */}
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js" async />
      </head>

      <body className="min-h-screen overflow-y-scroll antialiased font-['Prompt']">
        {children}
      </body>
    </html>
  );
}