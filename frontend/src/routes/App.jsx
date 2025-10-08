import React from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.jsx';

function Protected({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { token, user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white">
        <div className="max-w-3xl mx-auto p-4 flex items-center justify-between">
          <Link to={token ? '/dashboard' : '/'} className="font-semibold">ATM Simulator</Link>
          <nav className="flex items-center gap-4 text-sm">
            {token && (
              <>
                <Link className={location.pathname.includes('dashboard') ? 'font-semibold' : ''} to="/dashboard">Dashboard</Link>
                <Link className={location.pathname.includes('transfer') ? 'font-semibold' : ''} to="/transfer">Deposit/Withdraw</Link>
                <Link className={location.pathname.includes('transactions') ? 'font-semibold' : ''} to="/transactions">History</Link>
                <span className="text-gray-500">{user?.name}</span>
                <button className="px-2 py-1 border rounded" onClick={logout}>Logout</button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <div className="max-w-3xl mx-auto p-4">
          {token ? <Protected><Outlet /></Protected> : <Outlet />}
        </div>
      </main>
      <footer className="border-t bg-white text-center text-xs text-gray-500 py-3">React + Node + MySQL</footer>
    </div>
  );
}


