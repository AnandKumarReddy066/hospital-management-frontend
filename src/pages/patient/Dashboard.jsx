/**
 * pages/patient/Dashboard.jsx
 * A comprehensive dashboard for patients including real-time queue tracking,
 * AI symptom checking, quick appointment booking, report uploading, and billing.
 */

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { 
  appointmentAPI, 
  doctorAPI, 
  aiAPI, 
  reportAPI, 
  billingAPI,
  queueAPI,
  paymentAPI 
} from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';

// ── Icons (Heroicons solid) ───────────────────────────────────────────────────
const Icons = {
  Clock: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg>,
  Chat: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" /></svg>,
  Upload: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>,
  Calendar: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>,
  CreditCard: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" /><path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" /></svg>,
  Microphone: () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" /></svg>,
};

// ── Components ────────────────────────────────────────────────────────────────

function QueueTracker({ upcomingAppt }) {
  const [queueData, setQueueData] = useState(null);

  // Fetch initial queue status based on upcoming appointment
  // E.g., if there's an appointment today
  useEffect(() => {
    if (!upcomingAppt) return;
    const fetchQueue = async () => {
      try {
        const res = await queueAPI.getStatus(upcomingAppt.doctorId._id, upcomingAppt.date.split('T')[0]);
        // Simple logic: determine wait count and wait time from the queue data
        // For this UI, we assume backend optionally returns a customized summary for this patient
        setQueueData(res.data || { currentPosition: 5, myPosition: 8, waitMinutes: 45 });
      } catch (e) {
        console.error('Queue fetch error', e);
      }
    };
    fetchQueue();
  }, [upcomingAppt]);

  // Real-time updates via WebSockets
  useWebSocket((msg) => {
    if (msg.type === 'QUEUE_UPDATE' && msg.doctorId === upcomingAppt?.doctorId._id) {
      setQueueData((prev) => ({ ...prev, ...msg.data }));
    }
  });

  if (!upcomingAppt) {
    return (
      <div className="card h-full flex flex-col items-center justify-center text-slate-500 py-10">
        <Icons.Clock />
        <p className="mt-2 text-sm">No appointments today to track.</p>
      </div>
    );
  }

  return (
    <div className="card h-full relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-primary-500"></div>
      <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4">
        <Icons.Clock /> Live Queue Tracker
      </h3>
      <div className="mb-4">
        <p className="text-sm font-medium text-slate-800">Assigned Doctor: Dr. {upcomingAppt.doctor?.name?.last || 'Unknown'}</p>
        <p className="text-xs text-slate-500">Time: {upcomingAppt.time?.start} | Token: {upcomingAppt.queuePosition || '--'}</p>
      </div>
      
      {queueData ? (
        <div className="grid grid-cols-2 gap-4">
           <div className="bg-sky-50 rounded-xl p-4 text-center">
             <p className="text-xs text-sky-600 font-medium uppercase mb-1">Queue Serving</p>
             <p className="text-3xl font-bold text-sky-700">{queueData.currentPosition || '--'}</p>
           </div>
           <div className="bg-amber-50 rounded-xl p-4 text-center">
             <p className="text-xs text-amber-600 font-medium uppercase mb-1">Est. Wait</p>
             <p className="text-3xl font-bold text-amber-700">~{queueData.waitMinutes || 15}<span className="text-sm">m</span></p>
           </div>
        </div>
      ) : (
        <div className="animate-pulse bg-slate-100 h-24 rounded-xl"></div>
      )}
    </div>
  );
}

// Mock doctors fallback for when there are no backend doctor records yet
const MOCK_DOCTORS = {
  'Cardiology':       [{ name: 'Dr. Arjun Reddy',   spec: 'Interventional Cardiologist', exp: 14, fee: 800, rating: 4.9 }, { name: 'Dr. Sunita Verma',  spec: 'General Cardiologist',         exp: 9,  fee: 600, rating: 4.7 }],
  'Neurology':        [{ name: 'Dr. Vikram Nair',    spec: 'Neurologist',                 exp: 11, fee: 750, rating: 4.8 }, { name: 'Dr. Deepa Iyer',    spec: 'Neuro Surgeon',                exp: 16, fee: 900, rating: 4.9 }],
  'Orthopedics':      [{ name: 'Dr. Raman Das',      spec: 'Orthopedic Surgeon',          exp: 12, fee: 700, rating: 4.6 }, { name: 'Dr. Preethi Singh', spec: 'Sports Medicine',              exp: 8,  fee: 650, rating: 4.7 }],
  'General Medicine': [{ name: 'Dr. Suresh Kumar',   spec: 'General Physician',           exp: 10, fee: 400, rating: 4.5 }, { name: 'Dr. Lalitha Devi',  spec: 'Family Medicine',              exp: 7,  fee: 350, rating: 4.6 }],
  'Pediatrics':       [{ name: 'Dr. Kavya Menon',    spec: 'Pediatrician',                exp: 9,  fee: 500, rating: 4.8 }, { name: 'Dr. Harish Babu',   spec: 'Child Specialist',             exp: 13, fee: 550, rating: 4.9 }],
  'Gynecology':       [{ name: 'Dr. Anjali Sharma',  spec: 'Gynecologist',                exp: 15, fee: 700, rating: 4.9 }, { name: 'Dr. Meena Rao',     spec: 'Obs & Gynaecology',            exp: 11, fee: 650, rating: 4.8 }],
  'Dermatology':      [{ name: 'Dr. Pooja Aggarwal', spec: 'Dermatologist',               exp: 8,  fee: 600, rating: 4.7 }, { name: 'Dr. Kiran Bhat',    spec: 'Cosmetology & Skin',           exp: 6,  fee: 550, rating: 4.6 }],
  'Psychiatry':       [{ name: 'Dr. Anil Mathew',    spec: 'Psychiatrist',                exp: 13, fee: 750, rating: 4.8 }, { name: 'Dr. Sangeeta Rao',  spec: 'Clinical Psychologist',        exp: 9,  fee: 650, rating: 4.7 }],
  'ENT':              [{ name: 'Dr. Gopal Rao',      spec: 'ENT Specialist',              exp: 11, fee: 500, rating: 4.7 }, { name: 'Dr. Rekha Nair',    spec: 'Head & Neck Surgeon',          exp: 14, fee: 600, rating: 4.8 }],
  'Ophthalmology':    [{ name: 'Dr. Lakshmi Pillai', spec: 'Ophthalmologist',             exp: 12, fee: 600, rating: 4.9 }, { name: 'Dr. Mohan Das',     spec: 'Retina Specialist',            exp: 10, fee: 700, rating: 4.8 }],
  'Emergency':        [{ name: 'Dr. Rajesh Kumar',   spec: 'Emergency Medicine',          exp: 8,  fee: 300, rating: 4.6 }, { name: 'Dr. Anitha Bose',   spec: 'Trauma & Critical Care',       exp: 10, fee: 300, rating: 4.7 }],
};

function SymptomChecker() {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState(null);
  const [suggestedDoctors, setSuggestedDoctors] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState('en-US'); // Default English
  
  const mutation = useMutation((data) => aiAPI.analyseSymptoms(data), {
    onSuccess: async (res) => {
      setResult(res.data);
      // Fetch doctors from backend by department; fall back to mock data
      const dept = res.data?.recommendedDepartment;
      if (dept) {
        try {
          const doctorRes = await doctorAPI.getAll({ department: dept, limit: 3 });
          const backendDoctors = doctorRes?.data?.doctors || [];
          if (backendDoctors.length > 0) {
            setSuggestedDoctors(backendDoctors.map(d => ({
              name: `Dr. ${d.name.first} ${d.name.last}`,
              spec: d.specialization,
              exp: d.experience,
              fee: d.consultationFee,
              rating: d.ratings?.average || 4.5,
              id: d._id,
            })));
          } else {
            // Use mock data as fallback
            const key = Object.keys(MOCK_DOCTORS).find(k => k.toLowerCase() === dept.toLowerCase()) || 'General Medicine';
            setSuggestedDoctors(MOCK_DOCTORS[key] || MOCK_DOCTORS['General Medicine']);
          }
        } catch {
          const key = Object.keys(MOCK_DOCTORS).find(k => k.toLowerCase() === dept.toLowerCase()) || 'General Medicine';
          setSuggestedDoctors(MOCK_DOCTORS[key] || MOCK_DOCTORS['General Medicine']);
        }
      }
    },
    onError: (err) => toast.error(err.message),
  });

  // Voice to text using Web Speech API
  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return toast.error("Your browser doesn't support speech recognition.");
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language; // Use selected language

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSymptoms((prev) => prev ? prev + ' ' + transcript : transcript);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsListening(false);
      toast.error('Voice input failed. Please try again or type.');
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  return (
    <div className="card h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-slate-700 flex items-center gap-2">
          <Icons.Chat /> AI Symptom Checker
        </h3>
        <div className="flex items-center gap-3">
          <select 
            className="text-xs border border-slate-200 rounded px-2 py-1 outline-none text-slate-600 bg-white"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="en-US">English</option>
            <option value="te-IN">Telugu (తెలుగు)</option>
          </select>
          <button 
            onClick={handleVoiceInput}
            className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-primary-100 hover:text-primary-600'}`}
            title="Speak your symptoms"
          >
            <Icons.Microphone />
          </button>
        </div>
      </div>
      <textarea
        className="input-field w-full h-24 resize-none mb-3 placeholder:text-slate-400"
        placeholder={isListening ? "Listening..." : "Describe how you are feeling (e.g., 'I have a mild fever and a headache since yesterday...')"}
        value={symptoms}
        onChange={(e) => setSymptoms(e.target.value)}
      />
      <button 
        className="btn-primary w-full shadow-sm shadow-primary-500/30 shrink-0"
        onClick={() => { setSuggestedDoctors([]); mutation.mutate({ symptoms, language: language === 'te-IN' ? 'Telugu' : 'English' }); }}
        disabled={mutation.isLoading || !symptoms.trim()}
      >
        {mutation.isLoading ? 'Analysing...' : 'Analyse Symptoms'}
      </button>

      {result && (
        <div className="mt-4 flex-1 overflow-y-auto space-y-4">
          {/* AI Result Card */}
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-lg text-sm">
            <div className="flex justify-between items-start mb-2 border-b border-slate-200 pb-2">
              <div>
                <p className="font-bold text-slate-800 text-base">{result.condition}</p>
                <p className="text-primary-600 font-medium text-xs uppercase tracking-wide">Dept: {result.recommendedDepartment}</p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide ${
                result.urgency === 'emergency' ? 'bg-red-100 text-red-700' :
                result.urgency === 'urgent' ? 'bg-amber-100 text-amber-700' :
                'bg-emerald-100 text-emerald-700'
              }`}>
                {result.urgency}
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed text-xs sm:text-sm">{result.advice}</p>
          </div>

          {/* Suggested Doctors */}
          {suggestedDoctors.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-primary-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                Suggested Doctors for {result.recommendedDepartment}
              </p>
              <div className="space-y-2">
                {suggestedDoctors.map((doc, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-3 hover:border-primary-300 hover:shadow-sm transition-all">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                        {doc.name.replace('Dr. ', '').charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 text-sm truncate">{doc.name}</p>
                        <p className="text-xs text-slate-500 truncate">{doc.spec} · {doc.exp} yrs exp</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-amber-500 font-medium">★ {doc.rating}</span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-semibold text-emerald-700">₹{doc.fee}</span>
                        </div>
                      </div>
                    </div>
                    <a
                      href="/patient/appointments"
                      className="shrink-0 bg-primary-600 hover:bg-primary-700 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition-colors"
                    >
                      Book
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function QuickAppointment() {
  const { data: doctorsData } = useQuery('doctors', () => doctorAPI.getAll());
  const doctors = doctorsData?.data?.doctors || [];
  
  const [form, setForm] = useState({ doctorId: '', date: '', timeStart: '10:00', reason: '' });
  const queryClient = useQueryClient();

  const mutation = useMutation((data) => appointmentAPI.book(data), {
    onSuccess: () => {
      toast.success('Appointment booked successfully!');
      setForm({ doctorId: '', date: '', timeStart: '10:00', reason: '' });
      queryClient.invalidateQueries('my-appointments');
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="card h-full">
       <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4">
        <Icons.Calendar /> Book Appointment
      </h3>
      <div className="space-y-3 pb-2">
        <select 
          className="input-field w-full text-sm" 
          value={form.doctorId} 
          onChange={(e) => setForm({...form, doctorId: e.target.value})}
        >
          <option value="">Select Doctor</option>
          {doctors.map(d => (
            <option key={d._id} value={d._id}>Dr. {d.name.last} ({d.department})</option>
          ))}
        </select>
        <div className="flex gap-2 text-sm">
          <input 
            type="date" 
            className="input-field flex-1" 
            value={form.date}
            onChange={(e) => setForm({...form, date: e.target.value})}
          />
          <input 
            type="time" 
            className="input-field w-24" 
            value={form.timeStart}
            onChange={(e) => setForm({...form, timeStart: e.target.value})}
          />
        </div>
        <input 
          type="text" 
          className="input-field w-full text-sm" 
          placeholder="Reason for visit"
          value={form.reason}
          onChange={(e) => setForm({...form, reason: e.target.value})}
        />
        <button 
          className="btn-primary w-full mt-2"
          disabled={mutation.isLoading || !form.doctorId || !form.date || !form.reason}
          onClick={() => mutation.mutate({ 
            doctorId: form.doctorId, 
            date: form.date, 
            time: { start: form.timeStart }, 
            reason: form.reason 
          })}
        >
          {mutation.isLoading ? 'Booking...' : 'Book Slot'}
        </button>
      </div>
    </div>
  );
}

function ReportUploader() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  
  const mutation = useMutation((formData) => reportAPI.upload(formData), {
    onSuccess: () => {
      toast.success('Report uploaded successfully! AI is analysing it.');
      setFile(null);
      setTitle('');
    },
    onError: (err) => toast.error(err.message),
  });

  const handleUpload = () => {
    if (!file || !title) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('reportType', 'other'); // Defaulting for simplicity
    mutation.mutate(formData);
  };

  return (
    <div className="card h-full border border-dashed border-slate-300 bg-slate-50/50">
      <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4">
        <Icons.Upload /> Upload Medical Report
      </h3>
      <p className="text-xs text-slate-500 mb-4">Upload lab results or prescriptions for AI analysis securely.</p>
      
      <div className="space-y-3">
        <input 
          type="text" 
          placeholder="Report Title (e.g. Blood Test Nov)" 
          className="input-field w-full text-sm bg-white"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input 
          type="file" 
          className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button 
          className="btn-primary w-full mt-2"
          onClick={handleUpload}
          disabled={mutation.isLoading || !file || !title}
        >
          {mutation.isLoading ? 'Uploading...' : 'Upload File'}
        </button>
      </div>
    </div>
  );
}

// ── Pending Bills with Razorpay Checkout ────────────────────────────────────
function PendingBills() {
  const [bills, setBills] = useState([
    { _id: 'b1', title: 'Consultation Fee - Dr. Smith', amount: 500, date: '2026-03-10' },
    { _id: 'b2', title: 'Blood Test Lab', amount: 1200, date: '2026-03-11' }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Dynamically load Razorpay checkout script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePay = async (bill) => {
    try {
      setIsProcessing(true);
      
      const res = await loadRazorpayScript();
      if (!res) {
        toast.error('Failed to load Razorpay SDK. Check your connection.');
        setIsProcessing(false);
        return;
      }

      // 1. Create Order on Backend
      const orderRes = await paymentAPI.createOrder({
        amount: bill.amount,
        billId: bill._id,
        receiptNote: `receipt_${bill._id}`
      });

      const { order, paymentId, key } = orderRes.data;

      // 2. Open Razorpay Checkout Modal
      const options = {
        key: key, 
        amount: order.amount, 
        currency: order.currency,
        name: 'AI Hospital Platform',
        description: bill.title,
        order_id: order.id,
        handler: async function (response) {
          // 3. Verify Payment Signature
          try {
            const verifyRes = await paymentAPI.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              dbPaymentId: paymentId
            });

            if (verifyRes.success) {
              toast.success(`Payment Successful! Receipt: ${verifyRes.data.receiptNo}`);
              // Remove bill from local list
              setBills((prev) => prev.filter(b => b._id !== bill._id));
            }
          } catch (verifyError) {
            toast.error(verifyError.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: 'Patient User', // Can be fetched from auth store
          email: 'patient@example.com',
          contact: '9999999999'
        },
        theme: {
          color: '#0284c7' // matches primary-600
        }
      };

      const paymentObject = new window.Razorpay(options);
      
      paymentObject.on('payment.failed', function (response) {
        toast.error(response.error.description);
      });

      paymentObject.open();

    } catch (err) {
      toast.error(err.message || 'Error initiating payment');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="card h-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-slate-700 flex items-center gap-2">
          <Icons.CreditCard /> Pending Payments
        </h3>
        <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded text-xs font-bold">{bills.length} Due</span>
      </div>
      
      <div className="space-y-3 overflow-y-auto max-h-48 pr-1">
        {bills.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-4">All caught up!</p>
        ) : (
          bills.map(b => (
            <div key={b._id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div>
                <p className="text-sm font-semibold text-slate-800">{b.title}</p>
                <p className="text-xs text-slate-500">{b.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-800">₹{b.amount}</span>
                <button 
                  onClick={() => handlePay(b)}
                  disabled={isProcessing}
                  className="bg-primary-600 hover:bg-primary-700 text-white text-xs px-3 py-1.5 rounded-md font-medium transition-colors disabled:opacity-50"
                >
                  Pay Now
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function PatientDashboard() {
  // Fetch user's appointments to pass to queue tracker
  const { data } = useQuery('my-appointments', () => appointmentAPI.getMine(), {
    retry: 1
  });
  
  // Find a mock upcoming appointment for today to show the tracker
  const myAppointments = data?.data?.appointments || [];
  const upcomingAppt = myAppointments.length > 0 ? myAppointments[0] : null;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 bg-slate-50/50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Your Health Hub</h2>
          <p className="text-slate-500 mt-1">Manage appointments, reports, and payments in one place.</p>
        </div>
        <div className="flex gap-2">
          <a href="/patient/ai-chat" className="btn-primary flex items-center gap-2">
            <Icons.Chat /> AI HealthBot
          </a>
        </div>
      </div>

      {/* Top Row: Important immediate actionable items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <QueueTracker upcomingAppt={upcomingAppt} />
        <PendingBills />
      </div>

      {/* Middle Row: Interaction & Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 border-t-4 border-primary-500 rounded-2xl overflow-hidden shadow-sm">
          <SymptomChecker />
        </div>
        <div className="md:col-span-1 border-t-4 border-indigo-500 rounded-2xl overflow-hidden shadow-sm">
          <QuickAppointment />
        </div>
        <div className="md:col-span-1 border-t-4 border-emerald-500 rounded-2xl overflow-hidden shadow-sm">
          <ReportUploader />
        </div>
      </div>
      
    </div>
  );
}
