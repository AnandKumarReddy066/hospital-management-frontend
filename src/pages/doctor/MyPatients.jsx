/**
 * pages/doctor/MyPatients.jsx
 */
export default function MyPatientsPage() {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">My Patients</h2>
      <div className="card">
        <p className="text-slate-500 text-sm">All patients who have had appointments with you.</p>
        {/* TODO: Fetch from /api/patients and render searchable patient list */}
      </div>
    </div>
  );
}
