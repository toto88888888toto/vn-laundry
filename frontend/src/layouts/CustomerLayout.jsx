import { Outlet } from 'react-router-dom';
import CustomerHeader from '../components/customer/CustomerHeader.jsx';
import BottomNavigation from '../components/customer/BottomNavigation.jsx';

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <CustomerHeader />
      {/* pb leaves room for the mobile bottom nav */}
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 pb-28 md:pb-10 pt-4">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  );
}
