import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ReactNode } from "react";
import LogoutButton from "./logout-button";

export default async function NurseLayout({ children }: { children: ReactNode }) {
  const session = await getSession();

  if (!session?.userId || session.role !== "NURSE") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar for Desktop / Top Nav & Bottom Bar for Mobile */}
      <aside className="w-full md:w-64 bg-teal-900 text-white flex flex-col shrink-0 border-b md:border-b-0 md:border-r border-teal-800">
        <div className="p-4 md:p-6 border-b border-teal-800 flex justify-between items-center md:block">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-orange-400">Apricot</h2>
            <p className="text-xs md:text-sm text-teal-200 mt-1">Nurse Station</p>
          </div>
          <div className="md:hidden">
            <LogoutButton className="bg-teal-800 hover:bg-red-600 text-xs px-3 py-1.5" />
          </div>
        </div>

        <nav className="flex-1 p-2 md:p-4 flex flex-row overflow-x-auto space-x-2 md:flex-col md:space-x-0 md:space-y-2 no-scrollbar scroll-smooth">
          <Link href="/nurse" className="whitespace-nowrap px-4 py-2.5 md:py-3 rounded-lg hover:bg-teal-800 transition text-sm md:text-base font-medium">
            Dashboard
          </Link>
          <Link href="/nurse/schedule" className="whitespace-nowrap px-4 py-2.5 md:py-3 rounded-lg hover:bg-teal-800 transition text-sm md:text-base font-medium">
            Ward Schedule
          </Link>
          <Link href="/nurse/roster" className="whitespace-nowrap px-4 py-2.5 md:py-3 rounded-lg hover:bg-teal-800 transition text-sm md:text-base font-medium">
            Staff Roster
          </Link>
          <Link href="/nurse/reports" className="whitespace-nowrap px-4 py-2.5 md:py-3 rounded-lg hover:bg-teal-800 transition text-sm md:text-base font-medium">
            Reports
          </Link>
          <Link href="/nurse/pharmacy" className="whitespace-nowrap px-4 py-2.5 md:py-3 rounded-lg hover:bg-teal-800 transition text-sm md:text-base font-medium">
            Pharmacy
          </Link>
          <Link href="/nurse/labs" className="whitespace-nowrap px-4 py-2.5 md:py-3 rounded-lg hover:bg-teal-800 transition text-sm md:text-base font-medium">
            Lab Results
          </Link>
        </nav>

        <div className="p-4 border-t border-teal-800 hidden md:block">
          <LogoutButton className="bg-teal-800 hover:bg-red-600" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-[calc(100vh-64px)] md:h-screen overflow-hidden">
        <header className="bg-white shadow-sm h-14 md:h-16 flex items-center justify-between px-4 md:px-8 shrink-0">
          <h1 className="text-lg md:text-xl font-semibold text-slate-800 truncate">Clinical Workspace</h1>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8 pb-20 md:pb-8">
          {children}
        </div>
      </main>
    </div>
  );
}
