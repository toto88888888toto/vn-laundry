import { BrowserRouter, Routes, Route } from 'react-router-dom';

import CustomerLayout from './layouts/CustomerLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

import Home from './pages/customer/Home.jsx';
import Booking from './pages/customer/Booking.jsx';
import Success from './pages/customer/Success.jsx';
import Track from './pages/customer/Track.jsx';
import Orders from './pages/customer/Orders.jsx';
import OrderDetail from './pages/customer/OrderDetail.jsx';
import Profile from './pages/customer/Profile.jsx';
import Login from './pages/customer/Login.jsx';
import About from './pages/customer/About.jsx';

import AdminLogin from './pages/admin/AdminLogin.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import AdminBookings from './pages/admin/Bookings.jsx';
import Customers from './pages/admin/Customers.jsx';
import Logistics from './pages/admin/Logistics.jsx';
import Services from './pages/admin/Services.jsx';
import Prices from './pages/admin/Prices.jsx';
import Payments from './pages/admin/Payments.jsx';
import Reports from './pages/admin/Reports.jsx';
import Settings from './pages/admin/Settings.jsx';

import ErrorPage from './pages/ErrorPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer app */}
        <Route element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="book" element={<Booking />} />
          <Route path="track" element={<Track />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="profile" element={<Profile />} />
          <Route path="login" element={<Login />} />
          <Route path="about" element={<About />} />
        </Route>

        {/* Success is full-screen (still inside customer shell) */}
        <Route element={<CustomerLayout />}>
          <Route path="success" element={<Success />} />
        </Route>

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="customers" element={<Customers />} />
          <Route path="logistics" element={<Logistics />} />
          <Route path="services" element={<Services />} />
          <Route path="prices" element={<Prices />} />
          <Route path="payments" element={<Payments />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Errors */}
        <Route path="/403" element={<ErrorPage code={403} />} />
        <Route path="/500" element={<ErrorPage code={500} />} />
        <Route path="*" element={<ErrorPage code={404} />} />
      </Routes>
    </BrowserRouter>
  );
}
