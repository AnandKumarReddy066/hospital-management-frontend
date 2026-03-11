/**
 * pages/admin/ManageUsers.jsx
 */
export default function ManageUsers() {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Manage Users</h2>
      <div className="card">
        <p className="text-slate-500 text-sm">View, activate, or deactivate user accounts.</p>
        {/* TODO: Fetch from /api/admin/users, searchable table with toggle-status action */}
      </div>
    </div>
  );
}
