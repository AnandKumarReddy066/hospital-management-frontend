/**
 * pages/admin/Dashboard.jsx
 * Advanced Admin Analytics Dashboard with Chart.js
 */

import { useQuery } from 'react-query';
import { adminAPI } from '../../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AdminDashboard() {
  const { data, isLoading, error } = useQuery('admin-stats', adminAPI.getDashboard);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[500px]">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-500">
        <p>Failed to load dashboard data.</p>
      </div>
    );
  }

  const { summary, departmentStats, doctorPerformance, charts } = data?.data || {};

  // ── Prepare Chart Data ──────────────────────────────────────────────────────

  // 1. Revenue Line Chart (Last 7 Days)
  const revenueChartData = {
    labels: charts?.dailyRevenue?.map(d => d._id) || [],
    datasets: [
      {
        label: 'Daily Revenue (₹)',
        data: charts?.dailyRevenue?.map(d => d.revenue) || [],
        borderColor: '#0284c7', // primary-600
        backgroundColor: 'rgba(2, 132, 199, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  // 2. Appointments Bar Chart (Last 7 Days)
  const appointmentsChartData = {
    labels: charts?.dailyAppointments?.map(d => d._id) || [],
    datasets: [
      {
        label: 'Appointments',
        data: charts?.dailyAppointments?.map(d => d.count) || [],
        backgroundColor: '#8b5cf6', // purple-500
        borderRadius: 4,
      }
    ]
  };

  // 3. Department Distribution Doughnut Chart
  const departmentChartData = {
    labels: departmentStats?.map(d => d.department || 'Unknown') || [],
    datasets: [
      {
        data: departmentStats?.map(d => d.count) || [],
        backgroundColor: [
          '#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#64748b'
        ],
        borderWidth: 0,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 bg-slate-50/50 min-h-screen">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Admin Analytics</h2>
        <p className="text-slate-500 mt-1">Platform overview, revenue, and clinical performance.</p>
      </div>

      {/* ── Top Level Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Patients', value: summary?.totalPatients || 0, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Total Doctors', value: summary?.totalDoctors || 0, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: "Today's Appts", value: summary?.todayAppointments || 0, color: 'text-sky-600', bg: 'bg-sky-50' },
          { label: "Today's Revenue", value: `₹${summary?.todayRevenue?.toLocaleString() || 0}`, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((item, i) => (
          <div key={i} className="card border border-slate-100 shadow-sm flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold ${item.bg} ${item.color}`}>
              {/* Using simple initial fallback if no icon, or just the number inside the box */}
              {item.value}
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">{item.label}</p>
              <h4 className="text-2xl font-bold text-slate-800">{item.value}</h4>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Row 1 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-6">Revenue Trend (Last 7 Days)</h3>
          <div className="relative h-72">
            <Line data={revenueChartData} options={chartOptions} />
          </div>
        </div>
        
        <div className="card shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-6">Appointments Volume (Last 7 Days)</h3>
          <div className="relative h-72">
            <Bar data={appointmentsChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* ── Charts Row 2 & Tables ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Department Distribution */}
        <div className="card shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-700 mb-6">Doctors by Department</h3>
          <div className="relative h-64 flex justify-center">
            <Doughnut data={departmentChartData} options={{...chartOptions, cutout: '70%'}} />
          </div>
        </div>

        {/* Doctor Performance Table */}
        <div className="lg:col-span-2 card shadow-sm border border-slate-100 overflow-hidden flex flex-col">
          <h3 className="font-bold text-slate-700 mb-4">Top Performing Doctors (This Month)</h3>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="p-3 rounded-tl-lg font-semibold">Doctor Name</th>
                  <th className="p-3 font-semibold">Department</th>
                  <th className="p-3 rounded-tr-lg font-semibold text-right">Completed Appts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {doctorPerformance && doctorPerformance.length > 0 ? (
                  doctorPerformance.map((doc, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-medium text-slate-800">Dr. {doc.name}</td>
                      <td className="p-3 text-slate-500">
                        <span className="px-2 py-1 bg-slate-100 rounded text-xs">{doc.department || 'General'}</span>
                      </td>
                      <td className="p-3 text-right font-bold text-primary-600">{doc.completedCount}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="p-6 text-center text-slate-400">No data available for this month yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
