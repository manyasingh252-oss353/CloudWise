import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card, PageHeader, Stat } from '../components/UI.jsx';
import { apiFetch } from '../utils/api.js';

export default function Admin() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/api/admin/overview')
      .then((res) => {
        if (!active) return;
        if (!res.ok) {
          setError(res.data?.error || 'Unable to load administrator overview.');
          return;
        }
        setOverview(res.data);
      })
      .catch(() => {
        if (active) setError('Unable to reach the CloudWise backend.');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="Admin Controls"
        subtitle="Restricted system overview available only to administrator accounts."
      />
      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {overview && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <Stat label="Environment" value={overview.environment} />
            <Stat
              label="Evaluator Demo Login"
              value={overview.evaluatorDemoLoginEnabled ? 'Enabled' : 'Disabled'}
            />
            <Stat
              label="Configured Roles"
              value={Object.keys(overview.configuredAccountsByRole || {}).length}
            />
          </div>
          <Card title="Authentication Status">
            <div className="flex items-center gap-2 text-sm text-emerald-700 mb-3">
              <ShieldCheck size={18} />
              <span>{overview.message}</span>
            </div>
            <ul className="text-sm text-slate-600 space-y-1">
              <li>
                <b>Signed-in administrator:</b> {overview.admin}
              </li>
              <li>
                <b>Accounts by role:</b>{' '}
                {Object.entries(overview.configuredAccountsByRole || {})
                  .map(([role, count]) => `${role} (${count})`)
                  .join(', ')}
              </li>
              <li>
                <b>Checked at:</b> {overview.timestamp}
              </li>
            </ul>
          </Card>
        </div>
      )}
    </>
  );
}
