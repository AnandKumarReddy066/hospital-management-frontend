/**
 * pages/patient/Appointments.jsx
 */
import { useQuery } from 'react-query';
import { appointmentAPI } from '../../services/api';

const ClockIcon = () => (
  <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

export default function AppointmentsPage() {
  const { data, isLoading } = useQuery('my-appointments', () => appointmentAPI.getMine());
  const appointments = data?.data?.appointments || [];

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">My Appointments</h2>
          <p className="text-slate-500 mt-1">View your upcoming and past consultations.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-10 text-slate-500">Loading...</div>
      ) : appointments.length === 0 ? (
        <div className="card text-center py-12 text-slate-500">
          <ClockIcon />
          <p className="mt-2">No appointments found. Book one from the dashboard!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appt) => (
            <div key={appt._id} className="card flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-primary-500">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                    appt.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' :
                    appt.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {appt.status}
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                    {appt.type}
                  </span>
                </div>
                
                <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2 mt-2">
                  <UserIcon /> Dr. {appt.doctor?.name?.last || 'Unknown'} 
                  <span className="text-sm font-normal text-slate-500">({appt.doctor?.specialization || 'General'})</span>
                </h3>
                
                <p className="text-sm text-slate-600 mt-1 flex items-center gap-1">
                  <ClockIcon />
                  {new Date(appt.date || appt.appointmentDate).toLocaleDateString()} at {appt.time?.start}
                </p>
                <p className="text-sm text-slate-500 mt-2"><span className="font-semibold">Reason:</span> {appt.reason}</p>
              </div>
              
              <div className="text-right flex flex-col items-end gap-2">
                <div className="bg-slate-50 px-4 py-2 rounded-lg text-center border border-slate-100 w-32">
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Queue No.</p>
                  <p className="text-2xl font-black text-primary-600">{appt.queuePosition || '--'}</p>
                </div>
                {appt.status === 'confirmed' && (
                  <button className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
