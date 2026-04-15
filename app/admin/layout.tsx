import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ReactNode } from "react";
import LogoutButton from "./logout-button";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();

  if (!session?.userId || session.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col shrink-0 border-b md:border-b-0 md:border-r border-slate-700">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center md:block">
          <div>
            <h2 className="text-2xl font-bold text-orange-500">Apricot</h2>
            <p className="text-sm text-slate-400 mt-1">Admin Portal</p>
          </div>
        </div>

        <nav className="flex-1 p-4 flex flex-row overflow-x-auto space-x-2 md:flex-col md:space-x-0 md:space-y-2 no-scrollbar">
          <Link href="/admin" className="whitespace-nowrap px-4 py-3 rounded-lg hover:bg-slate-800 transition">
            Dashboard
          </Link>
          <Link href="/admin/patients" className="whitespace-nowrap px-4 py-3 rounded-lg hover:bg-slate-800 transition">
            Patient Care
          </Link>
          <Link href="/admin/wards" className="whitespace-nowrap px-4 py-3 rounded-lg hover:bg-slate-800 transition">
            Ward Management
          </Link>
          <Link href="/admin/staff" className="whitespace-nowrap px-4 py-3 rounded-lg hover:bg-slate-800 transition">
            Staff Directory
          </Link>
          <Link href="/admin/pharmacy" className="whitespace-nowrap px-4 py-3 rounded-lg hover:bg-slate-800 transition">
            Pharmacy Records
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-700 hidden md:block">
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen md:h-screen overflow-hidden">
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-4 md:px-8 shrink-0">
          <h1 className="text-lg md:text-xl font-semibold text-slate-800">Admin Control Center</h1>
          <div className="md:hidden">
             <LogoutButton />
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
