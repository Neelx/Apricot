"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <button 
      onClick={handleLogout} 
      className="text-sm font-medium bg-teal-800 hover:bg-teal-900 border border-teal-600 px-4 py-2 rounded-lg shadow-sm transition"
    >
      Sign Out
    </button>
  );
}
