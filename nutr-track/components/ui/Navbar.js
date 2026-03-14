"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faColumns, faClipboardList, faSignOutAlt } from "@fortawesome/free-solid-svg-icons";

const NAV_LINKS = [
  { id: "dashboard", label: "Dashboard", icon: faColumns },
  { id: "entries", label: "Food Entries", icon: faClipboardList },
];

export default function Navbar({ currentPage, setPage, user, onSignOut }) {
  // ดึงชื่อผู้ใช้มาโชว์ ถ้าชื่อยาว >10 ไปก็ตัดทิ้งใส่ ...
  const displayName = user?.displayName || user?.email?.split("@")[0] || "User";
  const userInitial = displayName[0].toUpperCase();
  const truncatedName = displayName.length > 10 ? displayName.slice(0, 10) + "…" : displayName;

  return (
    <nav className="sticky top-0 z-50 h-16 bg-[#15803d] shadow-[0_2px_16px_rgba(0,0,0,0.18)]">
      <div className="main-container h-full flex items-center gap-6">

        {/* Brand */}
        <button onClick={() => setPage("home")}
          className="flex items-center gap-2 text-[#ffff] font-bold">
          <span className="w-9 h-9 rounded-lg bg-[#ffff]/20 flex items-center justify-center">
            🥗</span> NutriTrack
        </button>

        {/* Links: วนลูปโชว์เมนูโดยใช้ FontAwesomeIcon */}
        <div className="flex gap-2 flex-1">
          {NAV_LINKS.map(({ id, label, icon }) => (
            <button key={id} onClick={() => setPage(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[#ffff] text-sm font-medium transition 
                ${currentPage === id ? "bg-[#ffff]/20" : "hover:bg-[#ffff]/10"}`}>
              <FontAwesomeIcon icon={icon} />{label}
            </button>
          ))}
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[#ffff] font-medium">
            <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold bg-[#ffff]/25">
              {userInitial}
            </span>
            {truncatedName}
          </div>

          {/* ปุ่ม Sign Out แบบไม่มีกล่อง และเปลี่ยนเป็นสีแดงตอน Hover */}
          <button onClick={onSignOut}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-[#ffff] text-sm border border-[#ffff]/30 hover:text-[#EF4444] hover:border-[#EF4444]">
            <FontAwesomeIcon icon={faSignOutAlt} />
            Sign Out
          </button>
        </div>

      </div>
    </nav>
  );
}