/**
 * pages/doctor/Dashboard.jsx
 * A comprehensive dashboard for doctors to manage their daily queue,
 * view patient details, enter diagnosis notes, and trigger lab revisits.
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { queueAPI, appointmentAPI } from '../../services/api';

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icons = {
  Users: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>,
  Check: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>,
  Clipboard: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" /><path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" /></svg>,
  Beaker: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M7 2a1 1 0 00-.707 1.707L7 4.414v3.758a1 1 0 01-.293.707l-4 4C.817 14.769 2.156 18 4.828 18h10.343c2.673 0 4.012-3.231 2.122-5.121l-4-4A1 1 0 0113 8.172V4.414l.707-.707A1 1 0 0013 2H7zm2 6.172V4h2v4.172a3 3 0 00.879 2.12l1.027 1.028a4 4 0 00-2.171.102l-.47.156a4 4 0 01-2.53 0l-.563-.187a1.993 1.993 0 00-.114-.035l1.063-1.063A3 3 0 009 8.172z" clipRule="evenodd" /></svg>,
  Bell: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" /></svg>,
};


export default function DoctorDashboard() {
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  // Fetch the doctor's queue for today
  const { data: queueData, isLoading } = useQuery(['doctor-queue', today], () => queueAPI.getDoctorQueue(today));
  const queue = queueData?.data || { entries: [], currentPatientId: null, currentPosition: 0 };
  
  const inConsultation = queue.entries.find(e => e.status === 'in-consultation');
  const waitingList    = queue.entries.filter(e => e.status === 'waiting' || e.status === 'called').sort((a,b) => a.position - b.position);
  const completedList  = queue.entries.filter(e => e.status === 'completed');

  // ── Call Next Patient Mutation ──────────────────────────────────────────────
  const callNextMutation = useMutation((queueId) => queueAPI.callNextPatient(queueId), {
    onSuccess: () => {
      toast.success('Patient called! Notification sent via WebSocket.');
      queryClient.invalidateQueries(['doctor-queue', today]);
    },
    onError: (err) => toast.error(err.message),
  });

  const handleCallNext = () => {
    if (waitingList.length === 0) return toast('No patients waiting');
    // Using the queue ID if we attached it, or passing the queue document ID + position
    // For simplicity, assuming backend takes queue document ID
    callNextMutation.mutate(queue._id);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 bg-slate-50/50 min-h-screen">
      
      {/* ── Header details ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Doctor Dashboard</h2>
          <p className="text-slate-500 mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex gap-4">
          <div className="text-center bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 uppercase font-bold">Waiting</p>
            <p className="text-xl font-bold text-amber-600">{waitingList.length}</p>
          </div>
          <div className="text-center bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 uppercase font-bold">Completed</p>
            <p className="text-xl font-bold text-emerald-600">{completedList.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ── Left Col: Current Patient & Diagnosis ── */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card shadow-md border-t-4 border-primary-500">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Icons.Users /> Currently Serving
              </h3>
              {!inConsultation && (
                <button 
                  onClick={handleCallNext} 
                  disabled={callNextMutation.isLoading || waitingList.length === 0}
                  className="btn-primary animate-pulse flex items-center gap-2"
                >
                  <Icons.Bell /> {callNextMutation.isLoading ? 'Calling...' : 'Call Next Patient'}
                </button>
              )}
            </div>

            {inConsultation ? (
              <CurrentConsultation patientData={inConsultation} />
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                <Icons.Users />
                <p className="mt-2 font-medium">No patient currently in consultation.</p>
                <p className="text-sm">Call the next patient in the queue to begin.</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Right Col: Queue List ── */}
        <div className="lg:col-span-1">
          <div className="card h-[calc(100vh-12rem)] min-h-[500px] flex flex-col">
            <h3 className="font-bold text-slate-800 mb-4 flex justify-between items-center">
              <span>Today's Queue</span>
              <span className="text-xs font-normal text-slate-500">Auto-updating</span>
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {isLoading ? (
                <div className="text-center py-4 text-slate-400 text-sm animate-pulse">Loading queue...</div>
              ) : waitingList.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">No patients waiting.</div>
              ) : (
                waitingList.map((entry) => (
                  <div key={entry._id} className={`p-3 rounded-lg border flex items-center justify-between ${
                    entry.status === 'called' ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-100'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        entry.status === 'called' ? 'bg-amber-600 text-white animate-bounce' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {entry.position}
                      </div>
                      <div>
                        {/* Assuming populate('patientId') provided the name */}
                        <p className="font-semibold text-slate-800 text-sm">{entry.patientId?.name?.first || 'Patient'} {entry.patientId?.name?.last || ''}</p>
                        <p className="text-xs text-slate-500">Slot: {entry.scheduledTime || '--'}</p>
                      </div>
                    </div>
                    {entry.status === 'called' && <span className="text-xs font-bold text-amber-600 px-2 py-1 bg-amber-100 rounded-md">Called</span>}
                  </div>
                ))
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Recently Completed</p>
              <div className="space-y-2">
                {completedList.slice(0, 3).map(entry => (
                  <div key={entry._id} className="flex justify-between items-center text-sm px-2 py-1 bg-slate-50 rounded">
                    <span className="text-slate-600 line-through">#{entry.position} {entry.patientId?.name?.first}</span>
                    <Icons.Check />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-component for the active consultation ────────────────────────────────
function CurrentConsultation({ patientData }) {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [needsLab, setNeedsLab] = useState(false);

  const completeMutation = useMutation((data) => appointmentAPI.addDiagnosis(patientData.appointmentId, data), {
    onSuccess: () => {
      toast.success('Consultation completed and saved.');
      queryClient.invalidateQueries('doctor-queue');
    },
    onError: (err) => toast.error(err.message),
  });

  const handleComplete = () => {
    completeMutation.mutate({
      notes,
      followUpDate: followUp || null,
      needsLabRevisit: needsLab,
      status: 'completed'
    });
  };

  const p = patientData.patientId || {};
  const name = p.name ? `${p.name.first} ${p.name.last}` : 'Patient Profile';

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
        <div className="flex gap-4 items-center">
          <div className="w-16 h-16 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-2xl font-bold">
            {name.charAt(0)}
          </div>
          <div>
            <h4 className="text-xl font-bold text-slate-800">{name}</h4>
            <div className="flex gap-3 text-sm text-slate-500 mt-1">
              <span>Token: <strong className="text-slate-700">#{patientData.position}</strong></span>
              <span>•</span>
              <span>Age/Gender: <strong>{p.age || '--'} / {p.gender || '--'}</strong></span>
            </div>
          </div>
        </div>
        <button className="text-sm font-medium text-primary-600 hover:text-primary-700 bg-primary-50 px-3 py-1.5 rounded-lg transition-colors">
          View Full Medical History &rarr;
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 flex items-center gap-2 mb-2">
            <Icons.Clipboard /> Diagnosis & Prescription Notes
          </label>
          <textarea 
            className="input-field w-full h-32 resize-none"
            placeholder="Enter diagnosis, prescribed medicines (e.g. Paracetamol 500mg 1-0-1), and advice..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          ></textarea>
        </div>
        
        <div className="space-y-4">
          <div>
             <label className="block text-sm font-semibold text-slate-700 mb-2">Follow-up Visit</label>
             <input 
               type="date" 
               className="input-field w-full"
               value={followUp}
               onChange={(e) => setFollowUp(e.target.value)}
               min={new Date().toISOString().split('T')[0]}
             />
          </div>
          <div className="p-4 rounded-xl bg-purple-50 border border-purple-100 flex items-start gap-3">
             <div className="mt-0.5 text-purple-600"><Icons.Beaker /></div>
             <div>
               <p className="text-sm font-semibold text-purple-900 mb-1">Lab Tests Required?</p>
               <label className="flex items-center gap-2 text-sm text-purple-700 cursor-pointer">
                 <input 
                   type="checkbox" 
                   className="w-4 h-4 rounded border-purple-300 text-purple-600 focus:ring-purple-500"
                   checked={needsLab}
                   onChange={(e) => setNeedsLab(e.target.checked)}
                 />
                 Mark for lab path revisit
               </label>
             </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button 
          onClick={handleComplete}
          disabled={completeMutation.isLoading || !notes.trim()}
          className="btn-primary w-full md:w-auto px-8 py-3 text-lg shadow-md shadow-primary-500/20"
        >
          {completeMutation.isLoading ? 'Saving...' : 'Complete Consultation'}
        </button>
      </div>
    </div>
  );
}
