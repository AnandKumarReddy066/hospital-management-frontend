/**
 * pages/patient/Billing.jsx
 */
export default function BillingPage() {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Billing</h2>
      <div className="card">
        <p className="text-slate-500 text-sm">View and pay outstanding bills via Stripe or Razorpay.</p>
        {/* TODO: Fetch bills and render PayNow buttons */}
      </div>
    </div>
  );
}
