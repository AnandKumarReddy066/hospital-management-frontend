/**
 * pages/patient/Appointments.jsx
 */
export default function AppointmentsPage() {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">My Appointments</h2>
      <div className="card">
        <p className="text-slate-500 text-sm">Book a new appointment or view upcoming and past visits.</p>
        {/* TODO: Implement appointment booking form (doctor search → date picker → slot picker → confirm) */}
      </div>
    </div>
  );
}
