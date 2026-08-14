import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import AdminSidebar from '../components/admin/AdminSidebar.jsx';
import { useAdminAuth } from '../context/AdminAuthContext.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';

export default function AdminLayout() {
  const { admin, ready } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!ready) return <LoadingSpinner full />;
  if (!admin) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block shrink-0">
        <div className="fixed inset-y-0 left-0 w-64">
          <AdminSidebar />
        </div>
      </aside>
      <div className="hidden lg:block w-64 shrink-0" />

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10">
            <AdminSidebar onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 h-14 flex items-center px-4 gap-3">
          <button onClick={() => setMobileOpen(true)} className="text-slate-600">
            <Menu size={22} />
          </button>
          <span className="font-bold text-brand-700">Admin</span>
        </header>
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
