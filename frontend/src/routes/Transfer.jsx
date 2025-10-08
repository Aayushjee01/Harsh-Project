import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';

export default function Transfer() {
  const { api } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onDeposit = async () => {
    setError(''); setMessage(''); setLoading(true);
    try {
      const { data } = await api.post('/deposit', { amount: Number(amount) });
      setMessage(`Deposited. New balance: $${Number(data.balance).toFixed(2)}`);
    } catch (e) {
      setError(e.response?.data?.error || 'Deposit failed');
    } finally { setLoading(false); }
  };

  const onWithdraw = async () => {
    setError(''); setMessage(''); setLoading(true);
    try {
      const { data } = await api.post('/withdraw', { amount: Number(amount) });
      setMessage(`Withdrawn. New balance: $${Number(data.balance).toFixed(2)}`);
    } catch (e) {
      setError(e.response?.data?.error || 'Withdraw failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-sm">
      <h1 className="text-2xl font-semibold mb-6">Deposit / Withdraw</h1>
      <div className="space-y-4">
        <input className="w-full border rounded px-3 py-2" type="number" min="0" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <div className="flex gap-3">
          <button disabled={loading || !amount} onClick={onDeposit} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50">Deposit</button>
          <button disabled={loading || !amount} onClick={onWithdraw} className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-50">Withdraw</button>
        </div>
        {message && <div className="text-green-700 text-sm">{message}</div>}
        {error && <div className="text-red-700 text-sm">{error}</div>}
      </div>
    </div>
  );
}


