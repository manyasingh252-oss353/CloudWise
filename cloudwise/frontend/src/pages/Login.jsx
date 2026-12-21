import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../state/AuthContext.jsx';
import { apiFetch } from '../utils/api.js';
import { Btn } from '../components/UI.jsx';

const DEMO_FEATURES = [
  'Live Dashboard & Backend Health Check',
  'Service Model Advisor (IaaS / PaaS / SaaS)',
  'Deployment Model Advisor (Public / Private / Hybrid / Community)',
  'ABES Cloud Cost Calculator & Comparisons',
  '24-Hour Auto-Scaling Simulator',
  'Cloud Computing Concepts & Project Overview'
];

export default function Login() {
  const { isAuthenticated, user, loading, authError, setAuthError, login, loginAsEvaluator } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [evaluatorSubmitting, setEvaluatorSubmitting] = useState(false);
  const [evaluatorStatus, setEvaluatorStatus] = useState({
    checked: false,
    enabled: true,
    email: 'evaluator@cloudwise.demo'
  });

  useEffect(() => {
    let active = true;
    apiFetch('/api/auth/evaluator-status', { token: null })
      .then((res) => {
        if (!active || !res.ok || !res.data) return;
        setEvaluatorStatus({
          checked: true,
          enabled: Boolean(res.data.enabled),
          email: res.data.email || 'evaluator@cloudwise.demo'
        });
      })
      .catch(() => {
        if (!active) return;
        setEvaluatorStatus((prev) => ({ ...prev, checked: true }));
      });
    return () => {
      active = false;
    };
  }, []);

  const getRedirectTarget = (loggedInUser) => {
    const requested = location.state?.from;
    if (!requested || requested === '/login') return '/';
    if (requested === '/admin' && loggedInUser?.role !== 'admin') return '/';
    return requested;
  };

  if (!loading && isAuthenticated) {
    return <Navigate to={getRedirectTarget(user)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!email.trim() || !password) {
      setAuthError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    const result = await login(email.trim(), password);
    setSubmitting(false);

    if (result.ok) {
      navigate(getRedirectTarget(result.user), { replace: true });
    }
  };

  const handleEvaluatorLogin = async () => {
    setAuthError('');
    setEvaluatorSubmitting(true);
    const result = await loginAsEvaluator();
    setEvaluatorSubmitting(false);

    if (result.ok) {
      navigate(getRedirectTarget(result.user), { replace: true });
    }
  };

  const busy = submitting || evaluatorSubmitting;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-white">
        {/* Standard Sign-In Panel */}
        <section className="p-6 md:p-8 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-indigo-950 font-bold text-2xl mb-2">
            <Cloud className="text-indigo-600" size={28} />
            <span>CloudWise</span>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            Sign in to access the ABES Cloud Service Model &amp; Cost Advisor.
          </p>

          {authError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <label className="block text-sm">
              <span className="text-slate-700 font-medium">Email address</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="you@cloudwise.demo"
                disabled={busy}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none disabled:opacity-60"
                required
              />
            </label>

            <label className="block text-sm">
              <span className="text-slate-700 font-medium">Password</span>
              <div className="relative mt-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  placeholder="Enter your password"
                  disabled={busy}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none disabled:opacity-60"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <Btn type="submit" disabled={busy} className="w-full flex items-center justify-center gap-2">
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </Btn>
          </form>

          <p className="mt-5 text-xs text-slate-400 flex items-center gap-1.5">
            <Lock size={13} />
            Secured with bcrypt password hashing and JWT authentication.
          </p>
        </section>

        {/* Dedicated Test Evaluator Login Panel */}
        <section className="bg-indigo-950 text-indigo-100 p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-600/30 border border-violet-400/40 px-3 py-1 text-xs font-medium text-violet-100 mb-4">
              <UserCheck size={14} />
              Test Evaluator Login
            </div>

            <h2 className="text-xl font-bold text-white">Reviewing CloudWise?</h2>
            <p className="text-sm text-indigo-200 mt-2">
              Use the dedicated evaluator account to explore all demonstration features without
              administrative controls.
            </p>

            <div className="mt-4 rounded-xl bg-indigo-900/70 border border-indigo-800 px-3.5 py-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-indigo-300">Demo email</span>
                <code className="text-white font-mono">{evaluatorStatus.email}</code>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-indigo-300">Assigned role</span>
                <span className="rounded bg-violet-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                  evaluator
                </span>
              </div>
            </div>

            <ul className="mt-5 space-y-2 text-xs text-indigo-100">
              {DEMO_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="text-violet-300 shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={handleEvaluatorLogin}
              disabled={busy || (evaluatorStatus.checked && !evaluatorStatus.enabled)}
              className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {evaluatorSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Signing in as Evaluator...
                </>
              ) : (
                <>
                  <UserCheck size={16} />
                  Sign in as Test Evaluator
                </>
              )}
            </button>

            {evaluatorStatus.checked && !evaluatorStatus.enabled && (
              <p className="text-xs text-amber-200 text-center">
                Demo evaluator access is not currently enabled on the server.
              </p>
            )}

            <p className="text-[11px] text-indigo-300 flex items-center justify-center gap-1.5">
              <ShieldCheck size={13} />
              Administrative controls are restricted for evaluator accounts.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
