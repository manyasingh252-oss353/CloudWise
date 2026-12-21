import { Link, Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../state/AuthContext.jsx';
import { Card } from './UI.jsx';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-600 gap-3">
        <Loader2 className="animate-spin text-indigo-600" size={28} />
        <p className="text-sm font-medium">Verifying CloudWise session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="max-w-xl mx-auto mt-10">
        <Card className="border-amber-200 bg-amber-50/40">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Administrative Access Restricted</h2>
              <p className="text-sm text-slate-600 mt-1">
                You are signed in as <b>{user?.email}</b> (role: <b>{user?.role}</b>). This
                account can explore all CloudWise demonstration features, but administrative
                controls are restricted to administrators.
              </p>
              <Link
                to="/"
                className="inline-block mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
              >
                Return to Dashboard
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return children;
}
