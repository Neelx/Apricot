"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton({ className }: { className?: string }) {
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
      className={`w-full text-white py-2 rounded-lg transition ${className || 'bg-teal-800 hover:bg-red-600'}`}
    >
      {loading ? "..." : "Log out"}
    </button>
  );
}
