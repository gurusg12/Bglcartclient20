import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#06130D] flex items-center justify-center text-sm text-[#9CB7A8]">
        Verifying session…
      </div>
    );
  }

  if (!user) {
    const loginPath = allowedRoles?.includes('SUPER_ADMIN') ? '/admin/login' : '/login';
    return <Navigate to={loginPath} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const home =
      user.role === 'SUPER_ADMIN' ? '/admin' : user.role === 'SELLER' ? '/seller' : '/customer';
    return <Navigate to={home} replace />;
  }

  return children;
}
