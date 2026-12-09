import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Services from './pages/Services.jsx';
import Electricians from './pages/Electricians.jsx';
import ElectricianDetail from './pages/ElectricianDetail.jsx';
import NewBooking from './pages/NewBooking.jsx';
import CustomerBookings from './pages/CustomerBookings.jsx';
import Addresses from './pages/Addresses.jsx';
import ElectricianDashboard from './pages/ElectricianDashboard.jsx';
import ElectricianProfile from './pages/ElectricianProfile.jsx';
import MyServices from './pages/MyServices.jsx';
import ElectricianEarnings from './pages/ElectricianEarnings.jsx';
import Profile from './pages/Profile.jsx';
import BookingDetail from './pages/BookingDetail.jsx';
import BookingConfirmation from './pages/BookingConfirmation.jsx';

import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminApprovals from './pages/admin/AdminApprovals.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminCatalog from './pages/admin/AdminCatalog.jsx';
import AdminBookings from './pages/admin/AdminBookings.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import AdminReviews from './pages/admin/AdminReviews.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/services" element={<Services />} />
          <Route path="/electricians" element={<Electricians />} />
          <Route path="/electricians/:id" element={<ElectricianDetail />} />

          {/* Customer pages */}
          {/* Booking starts from a service card; /book alone just shows the catalog */}
          <Route path="/book" element={<Navigate to="/services" replace />} />
          <Route
            path="/book/:serviceId"
            element={
              <ProtectedRoute roles={['CUSTOMER']}>
                <NewBooking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking-confirmed/:id"
            element={
              <ProtectedRoute roles={['CUSTOMER']}>
                <BookingConfirmation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute roles={['CUSTOMER']}>
                <CustomerBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/addresses"
            element={
              <ProtectedRoute roles={['CUSTOMER']}>
                <Addresses />
              </ProtectedRoute>
            }
          />

          {/* Any logged-in user */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/:id"
            element={
              <ProtectedRoute>
                <BookingDetail />
              </ProtectedRoute>
            }
          />

          {/* Electrician pages */}
          <Route
            path="/electrician"
            element={
              <ProtectedRoute roles={['ELECTRICIAN']}>
                <ElectricianDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/electrician/services"
            element={
              <ProtectedRoute roles={['ELECTRICIAN']}>
                <MyServices />
              </ProtectedRoute>
            }
          />
          <Route
            path="/electrician/earnings"
            element={
              <ProtectedRoute roles={['ELECTRICIAN']}>
                <ElectricianEarnings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/electrician/profile"
            element={
              <ProtectedRoute roles={['ELECTRICIAN']}>
                <ElectricianProfile />
              </ProtectedRoute>
            }
          />

          {/* Admin pages — nested under a shared layout with sub-navigation */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="approvals" element={<AdminApprovals />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="catalog" element={<AdminCatalog />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="reviews" element={<AdminReviews />} />
          </Route>

          {/* Anything unknown → home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
