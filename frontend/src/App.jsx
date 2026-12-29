import { BrowserRouter as Router, Navigate, Outlet, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PricingProvider } from './context/PricingContext';
import BuyerLocationPrompt from './components/BuyerLocationPrompt';
import { AdminAuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import CategorySelection from './pages/CategorySelection';
import PackagesListing from './pages/PackagesListing';
import AppointmentDetails from './pages/AppointmentDetails';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import PaymentSuccess from './pages/PaymentSuccess';
import TrackBooking from './pages/TrackBooking';
import About from './pages/About';

// Admin Pages
import DashboardOverview from './pages/admin/DashboardOverview';
import ClassManagement from './pages/admin/ClassManagement';
import AddEditClass from './pages/admin/AddEditClass';
import BookingManagement from './pages/admin/BookingManagement';
import UserManagement from './pages/admin/UserManagement';
import InvoiceManagement from './pages/admin/InvoiceManagement';
import SalesAnalytics from './pages/admin/SalesAnalytics';
import BookingCalendar from './pages/admin/BookingCalendar';

const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = /^\/admin(?:\/|$)/.test(location.pathname);

  return (
    <div className="flex flex-col min-h-screen font-sans">
      {!isAdminRoute && <Navbar />}
      <main className="flex-grow">
        <Routes>
          {/* Legacy customer auth routes redirect straight to browsing / tracking */}
          <Route path="/login" element={<Navigate to="/sessions" replace />} />
          <Route path="/register" element={<Navigate to="/sessions" replace />} />
          <Route path="/forgot-password" element={<Navigate to="/sessions" replace />} />
          <Route path="/reset-password" element={<Navigate to="/sessions" replace />} />
          <Route path="/profile" element={<Navigate to="/track-booking" replace />} />
          <Route path="/my-bookings" element={<Navigate to="/track-booking" replace />} />

          {/* Public guest browsing, checkout, payment, and tracking */}
          <Route path="/" element={<Home />} />
          <Route path="/sessions" element={<CategorySelection />} />
          <Route path="/classes" element={<PackagesListing />} />
          <Route path="/book/:id" element={<AppointmentDetails />} />
          <Route path="/checkout/:id" element={<Checkout />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/success/:id" element={<PaymentSuccess />} />
          <Route path="/track-booking" element={<TrackBooking />} />
          <Route path="/about" element={<About />} />

          <Route path="/admin" element={<AdminAuthProvider><Outlet /></AdminAuthProvider>}>
            <Route path="login" element={<Login isAdminMode />} />
            <Route element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
              <Route index element={<DashboardOverview />} />
              <Route path="classes" element={<ClassManagement />} />
              <Route path="classes/add" element={<AddEditClass />} />
              <Route path="classes/edit/:id" element={<AddEditClass />} />
              <Route path="bookings" element={<BookingManagement />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="clients" element={<UserManagement />} />
              <Route path="invoices" element={<InvoiceManagement />} />
              <Route path="analytics" element={<SalesAnalytics />} />
              <Route path="calendar" element={<BookingCalendar />} />
            </Route>
          </Route>
        </Routes>
      </main>
      {!isAdminRoute && <Footer />}
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
};

function App() {
  return (
    <PricingProvider>
      <Router>
        <AppContent />
        <BuyerLocationPrompt />
      </Router>
    </PricingProvider>
  );
}

export default App;
