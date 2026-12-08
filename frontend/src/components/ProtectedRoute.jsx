import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading, sessionError, retrySession } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (sessionError) {
    return (
      <div className="min-h-screen flex flex-col gap-4 items-center justify-center px-6">
        <p role="alert">We couldn’t check your session. Try connecting again.</p>
        <button type="button" className="btn-primary px-5 py-3" onClick={retrySession}>Try again</button>
      </div>
    );
  }

  if (!user || (adminOnly && user.role !== 'admin')) {
    const from = location.pathname + location.search + location.hash;
    return <Navigate to={adminOnly ? '/admin/login' : '/login'} state={{ from }} replace />;
  }

  return children;
};

export default ProtectedRoute;
