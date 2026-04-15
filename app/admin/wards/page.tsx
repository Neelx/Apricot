import { db } from "@/lib/db";
import IntakeForm from "./intake-form";
import { EditWardCapacityForm } from "./EditWardCapacityForm";

export default async function WardManagementPage() {
  const wards = await db.ward.findMany({
    include: { _count: { select: { patients: true } } }
  });

  const totalCapacity = wards.reduce((sum, w) => sum + w.capacity, 0);
  const totalOccupancy = wards.reduce((sum, w) => sum + w._count.patients, 0);
  const occupancyRate = totalCapacity > 0 ? (totalOccupancy / totalCapacity) * 100 : 0;

  const nursesOnDuty = await db.user.count({ where: { role: "NURSE", dutyStatus: "ON_DUTY" } });
  const staffRatio = totalOccupancy > 0 
    ? (nursesOnDuty > 0 ? `1 : ${Math.round(totalOccupancy / nursesOnDuty)}` : '0 Nurses')
    : 'No Patients';

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Ward Management</h2>
        <p className="text-slate-500 mt-1">Monitor capacity and handle continuous intakes.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col">
          <span className="text-slate-500 font-medium">Total Capacity</span>
          <span className="text-3xl font-bold text-slate-800 mt-2">{totalCapacity} Beds</span>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col">
          <span className="text-slate-500 font-medium">Total Occupancy</span>
          <span className="text-3xl font-bold text-slate-800 mt-2">{totalOccupancy} Admitted</span>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col">
          <span className="text-slate-500 font-medium">Occupancy Rate</span>
          <span className="text-3xl font-bold text-slate-800 mt-2">{occupancyRate.toFixed(1)}%</span>
        </div>
        <div className="border-orange-200 border-2 rounded-xl shadow-sm p-6 flex flex-col bg-orange-50/50">
          <span className="text-orange-800 font-medium">Active Staff Ratio</span>
          <span className="text-3xl font-bold text-orange-900 mt-2">{staffRatio}</span>
          <span className="text-xs text-orange-600 font-medium mt-2">Nurses : Patients</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {wards.map((ward) => (
          <div key={ward.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-800 capitalize">{ward.name} Ward</h3>
            <div className="mt-2 text-sm text-slate-500">
              <span className="font-medium text-slate-700">{ward._count.patients}</span> patients currently admitted
            </div>
            
            <EditWardCapacityForm wardId={ward.id} initialCapacity={ward.capacity} />
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-slate-800">New Patient Admission Intake</h3>
          <p className="text-sm text-slate-500">Register new incoming patients securely.</p>
        </div>

        <IntakeForm wards={wards} />
      </div>
    </div>
  );
}
