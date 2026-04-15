import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import LogoutButton from "./logout-button";

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  
  if (!session?.userId || session.role !== 'PATIENT') {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-teal-700 text-white sticky top-0 z-10 shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-tight">Patient Portal</h1>
          <LogoutButton />
        </div>
      </header>
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-6 pb-24 text-slate-800">
        {children}
      </main>
    </div>
  );
}
