/**
 * src/components/layouts/PublicLayout.jsx
 * Minimal layout for public (unauthenticated) pages.
 */
import { Outlet } from 'react-router-dom';

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-indigo-100">
      <Outlet />
    </div>
  );
}
