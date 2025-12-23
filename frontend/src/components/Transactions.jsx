import { useState } from 'react';
import TransactionForm from './TransactionForm';
import TransactionsList from './TransactionsList';

const Transactions = () => {
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTransactionAdded = () => {
    setShowForm(false);
    setRefreshKey(prev => prev + 1); // Force TransactionsList to refresh
    // Dispatch event to refresh dashboard
    window.dispatchEvent(new CustomEvent('transactionAdded'));
  };

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-white">Transactions</h1>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Transaction
            </button>
          )}
        </div>

        {showForm && (
          <TransactionForm
            onTransactionAdded={handleTransactionAdded}
            onCancel={() => setShowForm(false)}
          />
        )}

        <TransactionsList key={refreshKey} />
      </div>
    </div>
  );
};

export default Transactions;

