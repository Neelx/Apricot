"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="w-full bg-slate-800 text-white py-2 rounded-lg hover:bg-red-600 transition"
    >
      {loading ? "Logging out..." : "Log out"}
    </button>
  );
}
