import { useState, useEffect } from 'react';
import { profileAPI } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// --- FIXED: Component defined OUTSIDE to prevent focus bugs ---
const FloatingLabelInput = ({ 
  label, name, type = 'text', value, onChange, 
  required = false, placeholder, disabled, min, step, max 
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value !== '' && value !== null && value !== undefined;
  
  return (
    <div className="relative mb-5 group">
      <label
        className={`absolute left-4 transition-all duration-200 pointer-events-none ${
          isFocused || hasValue
            ? 'top-2 text-xs text-purple-400 font-bold uppercase tracking-wider'
            : 'top-1/2 -translate-y-1/2 text-white/50 text-base'
        }`}
      >
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        required={required}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        className={`
          w-full bg-white/10 backdrop-blur-sm border-2 rounded-xl text-white 
          outline-none transition-all duration-200 px-4
          ${isFocused ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-white/10 hover:border-white/20'}
          ${disabled ? 'opacity-50 cursor-not-allowed bg-white/5' : ''}
          ${isFocused || hasValue ? 'pt-7 pb-2' : 'py-3.5'}
        `}
        placeholder={isFocused ? placeholder : ''}
      />
    </div>
  );
};

const Profile = ({ onUserUpdate, onLogout, onDeleteAccount }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeSection, setActiveSection] = useState('financial');

  // Financial Configuration
  const [financialConfig, setFinancialConfig] = useState({
    monthlyIncome: 0,
    budgetCycleDate: 1,
    currency: 'USD',
    savingsGoal: 20
  });

  // Personal Details
  const [personalDetails, setPersonalDetails] = useState({
    displayName: '',
    email: ''
  });

  // Security
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await profileAPI.getProfile();
      const userData = response.data;
      setProfile(userData);
      
      setFinancialConfig({
        monthlyIncome: userData.monthlyIncome || 0,
        budgetCycleDate: userData.budgetCycleDate || 1,
        currency: userData.currency || 'USD',
        savingsGoal: userData.savingsGoal || 20
      });

      setPersonalDetails({
        displayName: userData.displayName || userData.name,
        email: userData.email
      });

    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFinancialConfigSave = async () => {
    try {
      setError('');
      setSuccess('');
      
      const monthlyIncome = parseFloat(financialConfig.monthlyIncome);
      const budgetCycleDate = parseInt(financialConfig.budgetCycleDate);
      const savingsGoal = parseInt(financialConfig.savingsGoal);
      
      if (isNaN(monthlyIncome) || monthlyIncome < 0) {
        setError('Monthly income must be a valid number');
        return;
      }
      
      const configToUpdate = {
        monthlyIncome,
        budgetCycleDate,
        currency: financialConfig.currency || 'USD',
        savingsGoal
      };
      
      const response = await profileAPI.updateProfile(configToUpdate);
      setProfile(response.data);
      setSuccess('Financial configuration updated successfully');
      if (onUserUpdate) onUserUpdate(response.data);
      window.dispatchEvent(new CustomEvent('profileUpdated'));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update configuration');
    }
  };

  const handlePersonalDetailsSave = async () => {
    try {
      setError('');
      setSuccess('');
      const response = await profileAPI.updateProfile({
        displayName: personalDetails.displayName
      });
      setProfile(response.data);
      setSuccess('Personal details updated successfully');
      if (onUserUpdate) onUserUpdate(response.data);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update personal details');
    }
  };

  const handlePasswordChange = async () => {
    try {
      setError('');
      setSuccess('');
      
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        setError('New passwords do not match');
        return;
      }
      if (passwordForm.newPassword.length < 6) {
        setError('New password must be at least 6 characters');
        return;
      }

      await profileAPI.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccess('Password changed successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change password');
    }
  };

  const handleToggle2FA = async () => {
    try {
      setError('');
      const response = await profileAPI.toggle2FA();
      setProfile({ ...profile, twoFactorEnabled: response.data.twoFactorEnabled });
      setSuccess(response.data.message);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to toggle 2FA');
    }
  };

  // --- NEW PDF EXPORT FUNCTION ---
  const handleExportData = async () => {
    try {
      const response = await profileAPI.exportData();
      const data = response.data;
      
      // Initialize PDF
      const doc = new jsPDF();

      // Header
      doc.setFontSize(22);
      doc.setTextColor(79, 70, 229); // Purple color
      doc.text("Financial Report", 14, 20);

      // Metadata
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 28);
      doc.text(`User: ${data.user?.name || 'User'}`, 14, 33);

      // Summary
      doc.setDrawColor(200);
      doc.line(14, 38, 196, 38);
      
      // Transactions Table
      const tableColumn = ["Date", "Type", "Category", "Desc", "Amount"];
      const tableRows = [];

      if (data.transactions && data.transactions.length > 0) {
        data.transactions.forEach(t => {
          const row = [
            new Date(t.date).toLocaleDateString(),
            t.type.toUpperCase(),
            t.category,
            t.description || '-',
            `${t.type === 'income' ? '+' : '-'}${t.amount}`
          ];
          tableRows.push(row);
        });
      }

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 45,
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229] },
        styles: { fontSize: 9 },
      });

      // Save File
      doc.save(`Budget_Report_${new Date().toISOString().slice(0,10)}.pdf`);
      
      setSuccess('PDF exported successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to export PDF');
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('Are you sure you want to delete all transactions and budgets?')) return;
    try {
      await profileAPI.resetData();
      setSuccess('All data has been reset');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset data');
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you absolutely sure? This cannot be undone.')) return;
    const confirmText = prompt('Type "DELETE" to confirm account deletion:');
    if (confirmText !== 'DELETE') return;

    try {
      await profileAPI.deleteAccount();
      if (onDeleteAccount) onDeleteAccount();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete account');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center text-white">Loading...</div>
      </div>
    );
  }

  // --- Removed Preferences from Navigation ---
  const sections = [
    { id: 'financial', label: 'Financial Config', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
    { id: 'personal', label: 'Personal Details', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> },
    { id: 'security', label: 'Security', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg> },
    { id: 'data', label: 'Data Management', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg> }
  ];

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
            Profile Settings
          </h1>
          <p className="text-white/70">Manage your account settings and preferences</p>
        </div>

        {/* Alerts */}
        {error && <div className="mb-6 bg-red-500/20 border-l-4 border-red-500 p-4 rounded-lg text-red-300">{error}</div>}
        {success && <div className="mb-6 bg-emerald-500/20 border-l-4 border-emerald-500 p-4 rounded-lg text-emerald-300">{success}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-4 sticky top-24 border border-white/20">
              <nav className="space-y-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                      activeSection === section.id
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md scale-105'
                        : 'text-white/70 hover:bg-white/10 hover:text-purple-400'
                    }`}
                  >
                    {section.icon}
                    <span>{section.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Financial Config */}
            {activeSection === 'financial' && (
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-8 border border-white/20">
                <h2 className="text-3xl font-bold text-white mb-6">Financial Configuration</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <FloatingLabelInput 
                    label="Monthly Income"
                    type="number"
                    value={financialConfig.monthlyIncome}
                    onChange={(e) => setFinancialConfig({ ...financialConfig, monthlyIncome: e.target.value })}
                  />
                  <FloatingLabelInput 
                    label="Savings Goal (%)"
                    type="number"
                    value={financialConfig.savingsGoal}
                    onChange={(e) => setFinancialConfig({ ...financialConfig, savingsGoal: e.target.value })}
                  />
                  <div className="relative mb-5">
                     <label className="block text-white/50 text-xs font-bold uppercase mb-2">Currency</label>
                     <select 
                       value={financialConfig.currency}
                       onChange={(e) => setFinancialConfig({ ...financialConfig, currency: e.target.value })}
                       className="w-full bg-white/10 border-2 border-white/10 rounded-xl text-white py-3 px-4 focus:border-purple-500 outline-none"
                     >
                        <option className="bg-slate-900" value="USD">USD ($)</option>
                        <option className="bg-slate-900" value="INR">INR (₹)</option>
                        <option className="bg-slate-900" value="EUR">EUR (€)</option>
                     </select>
                  </div>
                   <div className="relative mb-5">
                     <label className="block text-white/50 text-xs font-bold uppercase mb-2">Budget Cycle Day</label>
                     <select 
                       value={financialConfig.budgetCycleDate}
                       onChange={(e) => setFinancialConfig({ ...financialConfig, budgetCycleDate: e.target.value })}
                       className="w-full bg-white/10 border-2 border-white/10 rounded-xl text-white py-3 px-4 focus:border-purple-500 outline-none"
                     >
                        {[...Array(31)].map((_, i) => (
                          <option key={i+1} className="bg-slate-900" value={i+1}>{i+1}</option>
                        ))}
                     </select>
                  </div>
                </div>

                <button onClick={handleFinancialConfigSave} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 px-8 rounded-xl transition-all shadow-md hover:scale-105">
                  Save Financial Configuration
                </button>
              </div>
            )}

            {/* Personal Details */}
            {activeSection === 'personal' && (
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-8 border border-white/20">
                <h2 className="text-3xl font-bold text-white mb-6">Personal Details</h2>
                <div className="space-y-6">
                  <FloatingLabelInput 
                    label="Display Name"
                    value={personalDetails.displayName}
                    onChange={(e) => setPersonalDetails({ ...personalDetails, displayName: e.target.value })}
                  />
                  <FloatingLabelInput 
                    label="Email Address"
                    value={personalDetails.email}
                    disabled={true}
                  />
                  <button onClick={handlePersonalDetailsSave} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 px-8 rounded-xl transition-all shadow-md hover:scale-105">
                    Save Personal Details
                  </button>
                </div>
              </div>
            )}

            {/* Security */}
            {activeSection === 'security' && (
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-8 border border-white/20">
                <h2 className="text-3xl font-bold text-white mb-6">Security</h2>
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-white">Change Password</h3>
                  <FloatingLabelInput 
                    label="Current Password" type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FloatingLabelInput 
                      label="New Password" type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    />
                    <FloatingLabelInput 
                      label="Confirm Password" type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    />
                  </div>
                  <button onClick={handlePasswordChange} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 px-8 rounded-xl transition-all shadow-md hover:scale-105">
                    Change Password
                  </button>

                  <div className="border-t border-white/10 pt-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-bold text-white">Two-Factor Authentication</h3>
                      <button onClick={handleToggle2FA} className={`px-6 py-2 rounded-lg font-bold ${profile?.twoFactorEnabled ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
                        {profile?.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Data Management - WITH PDF EXPORT */}
            {activeSection === 'data' && (
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-8 border border-white/20">
                <h2 className="text-3xl font-bold text-white mb-6">Data Management</h2>
                <div className="space-y-6">
                  <div className="bg-blue-500/10 border border-blue-500/30 p-6 rounded-xl flex justify-between items-center">
                    <div>
                      <h3 className="text-blue-300 font-bold">Export Data (PDF)</h3>
                      <p className="text-blue-200/70 text-sm">Download your financial report as a PDF.</p>
                    </div>
                    <button onClick={handleExportData} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">Export PDF</button>
                  </div>
                  
                  <div className="bg-amber-500/10 border border-amber-500/30 p-6 rounded-xl flex justify-between items-center">
                    <div>
                      <h3 className="text-amber-300 font-bold">Reset Data</h3>
                      <p className="text-amber-200/70 text-sm">Clear all transactions and budgets.</p>
                    </div>
                    <button onClick={handleResetData} className="bg-amber-600 text-white px-6 py-2 rounded-lg hover:bg-amber-700 transition-colors">Reset</button>
                  </div>

                  <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-xl flex justify-between items-center">
                    <div>
                      <h3 className="text-red-300 font-bold">Delete Account</h3>
                      <p className="text-red-200/70 text-sm">Permanently delete your account.</p>
                    </div>
                    <button onClick={handleDeleteAccount} className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors">Delete</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;