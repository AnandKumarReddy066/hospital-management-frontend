/**
 * pages/LandingPage.jsx
 */

import { Link } from 'react-router-dom';

const features = [
  { icon: '🤖', title: 'AI Diagnostics',     desc: 'Symptom checker and report analysis powered by GPT-4o.' },
  { icon: '📅', title: 'Smart Scheduling',   desc: 'Book and manage appointments with real-time availability.' },
  { icon: '💳', title: 'Seamless Billing',   desc: 'Stripe & Razorpay integration with digital invoices.' },
  { icon: '📡', title: 'Real-time Updates',  desc: 'WebSocket-based live queue and notification system.' },
  { icon: '🔒', title: 'Secure & Compliant', desc: 'JWT auth, RBAC, and encrypted data at every layer.' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Insights for admins, doctors, and hospital management.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="container mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold text-slate-800 mb-4">
          AI-Powered <span className="text-primary-500">Hospital</span> Management
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-8">
          A complete platform for hospitals and clinics — appointments, billing, medical records, and AI diagnostics in one place.
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/register" className="btn-primary text-base px-6 py-3">Get Started</Link>
          <Link to="/login" className="border border-slate-200 bg-white text-slate-600 font-medium px-6 py-3 rounded-lg hover:bg-slate-50 transition-colors text-base">Sign In</Link>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon, title, desc }) => (
            <div key={title} className="card hover:shadow-md transition-shadow">
              <div className="text-4xl mb-3">{icon}</div>
              <h3 className="font-semibold text-slate-800 mb-1">{title}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
