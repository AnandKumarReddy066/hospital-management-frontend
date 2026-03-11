/**
 * pages/patient/MedicalRecords.jsx
 */
export default function MedicalRecordsPage() {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Medical Records</h2>
      <div className="card">
        <p className="text-slate-500 text-sm">All lab reports, prescriptions, and imaging results.</p>
        {/* TODO: Fetch from /api/reports/my and render cards with AI analysis badge */}
      </div>
    </div>
  );
}
