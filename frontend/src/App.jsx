import { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Budgets from './components/Budgets';
import Profile from './components/Profile';
import Landing from './components/Landing';
import Login from './components/Login';
import Register from './components/Register';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
      setShowLanding(false);
    }
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setShowLanding(true);
  };

  const handleUserUpdate = (updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const handleDeleteAccount = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    if (showLanding) {
      return (
        <Landing
          onGetStarted={() => setShowLanding(false)}
          onViewDemo={() => setShowLanding(false)}
        />
      );
    }
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
        {showRegister ? (
          <Register onRegister={handleLogin} onSwitchToLogin={() => setShowRegister(false)} />
        ) : (
          <Login onLogin={handleLogin} onSwitchToRegister={() => setShowRegister(true)} />
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-900 min-h-screen">
      <nav className="bg-white/10 backdrop-blur-xl border-b border-white/20 shadow-lg p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Budget Planner</h1>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveTab('profile')}
                className={`relative group flex items-center gap-2 transition-colors ${
                  activeTab === 'profile'
                    ? 'text-purple-400'
                    : 'text-white/70 hover:text-purple-400'
                }`}
                title={`Profile - ${user.name}`}
              >
                <div className={`w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold shadow-md hover:shadow-lg transition-all ${
                  activeTab === 'profile' ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-slate-900' : ''
                }`}>
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:block text-sm font-medium">{user.name}</span>
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-300 hover:text-red-200 px-4 py-2 rounded-xl transition-colors border border-red-500/30"
              >
                Logout
              </button>
            </div>
          </div>
          <div className="flex gap-4 border-b border-white/10">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 font-semibold transition-colors border-b-2 ${
                activeTab === 'dashboard'
                  ? 'text-purple-400 border-purple-400'
                  : 'text-white/70 border-transparent hover:text-purple-400'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`px-4 py-2 font-semibold transition-colors border-b-2 ${
                activeTab === 'transactions'
                  ? 'text-purple-400 border-purple-400'
                  : 'text-white/70 border-transparent hover:text-purple-400'
              }`}
            >
              Transactions
            </button>
            <button
              onClick={() => setActiveTab('budgets')}
              className={`px-4 py-2 font-semibold transition-colors border-b-2 ${
                activeTab === 'budgets'
                  ? 'text-purple-400 border-purple-400'
                  : 'text-white/70 border-transparent hover:text-purple-400'
              }`}
            >
              Budgets
            </button>
          </div>
        </div>
      </nav>
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'transactions' && <Transactions />}
      {activeTab === 'budgets' && <Budgets />}
      {activeTab === 'profile' && (
        <Profile
          onUserUpdate={handleUserUpdate}
          onLogout={handleLogout}
          onDeleteAccount={handleDeleteAccount}
        />
      )}
    </div>
  );
}

export default App;

