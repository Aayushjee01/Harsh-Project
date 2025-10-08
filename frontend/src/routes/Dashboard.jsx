import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.jsx';

export default function Dashboard() {
  const { api, user } = useAuth();
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    setLoading(true);
    try {
      const { data } = await api.get(`/balance/${user.id}`);
      setBalance(data.balance);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load balance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Welcome, {user?.name}</h1>
      <div className="p-4 border rounded bg-white">
        <div className="text-sm text-gray-500">Current Balance</div>
        <div className="text-3xl font-semibold">{loading ? 'Loading...' : (error ? '-' : `$${Number(balance).toFixed(2)}`)}</div>
        {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
        <button onClick={load} className="mt-4 px-3 py-2 border rounded">Refresh</button>
      </div>
      <div className="flex gap-3">
        <Link to="/transfer" className="px-4 py-2 bg-blue-600 text-white rounded">Deposit / Withdraw</Link>
        <Link to="/transactions" className="px-4 py-2 bg-gray-800 text-white rounded">Transaction History</Link>
      </div>
    </div>
  );
}


