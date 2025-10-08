import React, { useEffect, useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';

export default function Transactions() {
  const { api, user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setError(''); setLoading(true);
    try {
      const { data } = await api.get(`/transactions/${user.id}`);
      setRows(data.transactions || []);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Transaction History</h1>
      {loading ? 'Loading...' : (
        <div className="overflow-x-auto border rounded bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-2">Type</th>
                <th className="text-left p-2">Amount</th>
                <th className="text-left p-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="p-2 capitalize">{t.type}</td>
                  <td className="p-2">${Number(t.amount).toFixed(2)}</td>
                  <td className="p-2">{new Date(t.date).toLocaleString()}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr><td className="p-3 text-gray-500" colSpan={3}>No transactions</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {error && <div className="text-red-700 text-sm mt-2">{error}</div>}
    </div>
  );
}


