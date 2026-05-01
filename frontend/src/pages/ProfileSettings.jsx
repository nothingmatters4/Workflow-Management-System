import React, { useState } from 'react';
import axios from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';

export default function ProfileSettings() {
  const { user } = useAuth();
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) return toast.error("New passwords do not match!");
    if (passwords.new.length < 6) return toast.error("Password must be at least 6 characters.");

    setIsSubmitting(true);
    try {
      await axios.patch('/auth/change-password', {
        currentPassword: passwords.current,
        newPassword: passwords.new
      });
      
      toast.success("Security updated! Redirecting...", {
        style: { border: '1px solid #f59e0b', color: '#92400e' }
      });
      
      // Update the local context
      const updatedUser = { ...user, requiresPasswordChange: false };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setTimeout(() => {
        window.location.href = user.role === 'Admin' ? '/admin/users' : '/dashboard';
      }, 1500);

    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update password.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50/40 flex items-center justify-center p-6 font-sans">
      <Toaster position="top-center" />
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-amber-100">
        
        {user?.requiresPasswordChange && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-sm flex gap-3 items-start">
            <span className="text-xl">🛡️</span>
            <div>
              <span className="font-bold block mb-1">Action Required</span>
              For your security, you must change your default password before accessing the orchestration network.
            </div>
          </div>
        )}

        <h1 className="text-2xl font-black text-amber-950 mb-6 flex items-center gap-2">
          <span className="bg-amber-100 p-2 rounded-xl">🔑</span>
          Account Security
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-amber-800 mb-1.5 ml-1">Current Password</label>
            <input 
              required type="password" 
              placeholder="••••••••"
              value={passwords.current} 
              onChange={e => setPasswords({...passwords, current: e.target.value})}
              className="w-full p-3.5 bg-amber-50/30 border border-amber-100 rounded-xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium" 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-amber-800 mb-1.5 ml-1">New Password</label>
            <input 
              required type="password" 
              placeholder="Minimum 6 characters"
              value={passwords.new} 
              onChange={e => setPasswords({...passwords, new: e.target.value})}
              className="w-full p-3.5 bg-amber-50/30 border border-amber-100 rounded-xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium" 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-amber-800 mb-1.5 ml-1">Confirm New Password</label>
            <input 
              required type="password" 
              placeholder="Confirm your new access phrase"
              value={passwords.confirm} 
              onChange={e => setPasswords({...passwords, confirm: e.target.value})}
              className="w-full p-3.5 bg-amber-50/30 border border-amber-100 rounded-xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium" 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isSubmitting} 
            className={`w-full mt-4 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-amber-100 flex items-center justify-center gap-2 ${
              isSubmitting 
                ? 'bg-amber-300 cursor-not-allowed' 
                : 'bg-amber-500 hover:bg-amber-600 hover:-translate-y-0.5'
            }`}
          >
            {isSubmitting ? 'Updating Credentials...' : 'Secure My Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-xs font-bold text-amber-900/40 uppercase tracking-widest">
          Internal Security Protocol v2.4
        </p>
      </div>
    </div>
  );
}