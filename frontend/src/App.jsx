import { BrowserRouter as Router, Navigate, Outlet, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PricingProvider } from './context/PricingContext';
import BuyerLocationPrompt from './components/BuyerLocationPrompt';
import { AdminAuthProvider, AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import { buyerReturnPath } from './utils/authReturnPath';

// Layouts
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import CategorySelection from './pages/CategorySelection';
import PackagesListing from './pages/PackagesListing';
import AppointmentDetails from './pages/AppointmentDetails';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import PaymentSuccess from './pages/PaymentSuccess';
import About from './pages/About';
import UserProfile from './pages/UserProfile';
import MyBookings from './pages/MyBookings';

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
  const { user, loading, restoredSession } = useAuth();
  const isAuthRoute = ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname);
  const isAdminRoute = /^\/admin(?:\/|$)/.test(location.pathname);
  const restoredHome = restoredSession && user ? buyerReturnPath(location.state?.from) : null;

  if (loading && ['/login', '/register'].includes(location.pathname)) {
    return <main className="min-h-screen flex items-center justify-center" role="status">Checking your session…</main>;
  }

  return (
    <div className="flex flex-col min-h-screen font-sans">
      {!isAuthRoute && !isAdminRoute && <Navbar />}
      <main className="flex-grow">
        <Routes>
          <Route path="/login" element={restoredHome ? <Navigate to={restoredHome} replace /> : <Login />} />
          <Route path="/register" element={restoredHome ? <Navigate to={restoredHome} replace /> : <Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          <Route path="/" element={<Home />} />
          <Route path="/sessions" element={<CategorySelection />} />
          <Route path="/classes" element={<PackagesListing />} />
          <Route path="/book/:id" element={<AppointmentDetails />} />
          <Route path="/checkout/:id" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
          <Route path="/success/:id" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
          <Route path="/about" element={<About />} />
          <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />

          <Route path="/admin" element={<AdminAuthProvider><Outlet /></AdminAuthProvider>}>
            <Route path="login" element={<Login isAdminMode />} />
            <Route element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
              <Route index element={<DashboardOverview />} />
              <Route path="classes" element={<ClassManagement />} />
              <Route path="classes/add" element={<AddEditClass />} />
              <Route path="classes/edit/:id" element={<AddEditClass />} />
              <Route path="bookings" element={<BookingManagement />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="invoices" element={<InvoiceManagement />} />
              <Route path="analytics" element={<SalesAnalytics />} />
              <Route path="calendar" element={<BookingCalendar />} />
            </Route>
          </Route>
        </Routes>
      </main>
      {!isAuthRoute && !isAdminRoute && <Footer />}
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
};

function App() {
  return (
    <PricingProvider>
      <AuthProvider>
        <Router>
          <AppContent />
          <BuyerLocationPrompt />
        </Router>
      </AuthProvider>
    </PricingProvider>
  );
}

export default App;
