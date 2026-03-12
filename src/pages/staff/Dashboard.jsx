/**
 * pages/staff/Dashboard.jsx
 * Staff portal — appointment management, patient intake, and queue control.
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { appointmentAPI, queueAPI } from '../../services/api';

const StatusBadge = ({ status }) => {
  const colors = {
    scheduled: 'bg-sky-100 text-sky-700',
    completed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-red-100 text-red-700',
    in_progress: 'bg-amber-100 text-amber-700',
    pending: 'bg-slate-100 text-slate-600',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide ${colors[status] || colors.pending}`}>
      {status?.replace('_', ' ')}
    </span>
  );
};

export default function StaffDashboard() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('all');
  const today = new Date().toISOString().split('T')[0];

  const { data, isLoading } = useQuery('all-appointments', () => appointmentAPI.getAll({ date: today }), {
    retry: 1,
  });

  const appointments = data?.data?.appointments || [];

  const filtered = filter === 'all'
    ? appointments
    : appointments.filter((a) => a.status === filter);

  const statusMutation = useMutation(
    ({ id, status }) => appointmentAPI.updateStatus(id, { status }),
    {
      onSuccess: () => {
        toast.success('Status updated!');
        queryClient.invalidateQueries('all-appointments');
      },
      onError: (err) => toast.error(err.message),
    }
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 bg-slate-50/50 min-h-screen">
      <div className="mb-6">
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Staff Portal</h2>
        <p className="text-slate-500 mt-1">Manage today's appointments and patient intake for {today}.</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'scheduled', 'in_progress', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              filter === s
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-primary-400'
            }`}
          >
            {s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>
        ))}
      </div>

      {/* Appointments Table */}
      <div className="card shadow-sm border border-slate-100 overflow-x-auto">
        <h3 className="font-bold text-slate-700 mb-4">Today's Appointments</h3>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400">No appointments found.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-3 font-semibold">Patient</th>
                <th className="p-3 font-semibold">Doctor</th>
                <th className="p-3 font-semibold">Time</th>
                <th className="p-3 font-semibold">Status</th>
                <th className="p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((appt) => (
                <tr key={appt._id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-medium text-slate-800">
                    {appt.patient?.firstName} {appt.patient?.lastName}
                  </td>
                  <td className="p-3 text-slate-500">
                    Dr. {appt.doctor?.name?.first} {appt.doctor?.name?.last}
                  </td>
                  <td className="p-3 text-slate-500">{appt.time?.start || '--'}</td>
                  <td className="p-3"><StatusBadge status={appt.status} /></td>
                  <td className="p-3">
                    <div className="flex gap-2 flex-wrap">
                      {appt.status === 'scheduled' && (
                        <button
                          onClick={() => statusMutation.mutate({ id: appt._id, status: 'in_progress' })}
                          className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded hover:bg-amber-200 transition-colors font-medium"
                        >
                          Check In
                        </button>
                      )}
                      {appt.status === 'in_progress' && (
                        <button
                          onClick={() => statusMutation.mutate({ id: appt._id, status: 'completed' })}
                          className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded hover:bg-emerald-200 transition-colors font-medium"
                        >
                          Complete
                        </button>
                      )}
                      {['scheduled', 'pending'].includes(appt.status) && (
                        <button
                          onClick={() => statusMutation.mutate({ id: appt._id, status: 'cancelled' })}
                          className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded hover:bg-red-100 transition-colors font-medium"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
