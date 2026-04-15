import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"

export default async function WardSchedulePage() {
  const session = await getSession();
  if (!session || session.role !== 'NURSE') redirect('/');

  // Placeholder data for ward schedule
  const schedule = [
    { time: "08:00 AM", task: "Morning Vitals Round", ward: "Ward A", status: "completed" },
    { time: "09:30 AM", task: "Administer Medications", ward: "Ward A", status: "pending" },
    { time: "11:00 AM", task: "Doctor Rounds Assisting", ward: "Ward B", status: "pending" },
    { time: "01:00 PM", task: "Lunch Break", ward: "Staff Room", status: "pending" },
    { time: "02:30 PM", task: "Afternoon Vitals Round", ward: "Ward A", status: "pending" },
  ];

  return (
    <div className="p-4 sm:p-6 pb-24 md:pb-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Ward Schedule</h1>
          <p className="text-slate-500 mt-1">Your assigned tasks and shifts for today.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {schedule.map((task, i) => (
            <li key={i} className="p-4 sm:p-6 hover:bg-slate-50 transition">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${task.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {task.time}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{task.task}</p>
                    <p className="text-sm text-slate-500">{task.ward}</p>
                  </div>
                </div>
                <button className="text-sm border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100">
                  {task.status === 'completed' ? 'Done' : 'Mark Done'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
