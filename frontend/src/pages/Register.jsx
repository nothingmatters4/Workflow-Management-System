import React, { useState } from 'react';

// --- MOCK LOGIN COMPONENT (AMBER THEME) ---
const Login = ({ onNavigate }) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-amber-50/40">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-3xl shadow-xl border border-amber-100">
        <h2 className="text-2xl font-black text-center text-amber-950 tracking-tight">Log In</h2>
        <p className="text-center text-amber-700/60 text-sm font-medium">
          This is a simulated login page to demonstrate navigation.
        </p>
        <button 
          onClick={() => onNavigate('register')}
          className="w-full py-3 mt-4 text-amber-600 border border-amber-200 rounded-xl font-bold hover:bg-amber-50 transition-all shadow-sm"
        >
          Back to Registration
        </button>
      </div>
    </div>
  );
};

// --- ADAPTED REGISTER COMPONENT (AMBER THEME) ---
const Register = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Admin',
    team: 'Management'
  });
  
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500)); 
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => {
        onNavigate('login');
      }, 2000);
      
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-amber-50/40 p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-3xl shadow-xl border border-amber-100">
        <div className="text-center">
          <span className="text-amber-600 font-black tracking-tighter text-sm uppercase">Access Request</span>
          <h2 className="text-3xl font-black text-amber-950 tracking-tight">Create Account</h2>
        </div>
        
        {error && (
          <div className="p-4 text-sm font-bold text-rose-700 bg-rose-50 border border-rose-100 rounded-xl flex gap-2 items-center">
            <span>⚠️</span> {error}
          </div>
        )}
        {success && (
          <div className="p-4 text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl flex gap-2 items-center">
            <span>✨</span> {success}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black text-amber-800/60 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
            <input 
              type="text" 
              name="name" 
              required 
              value={formData.name} 
              onChange={handleChange}
              placeholder="Jane Doe"
              className="w-full p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-medium text-amber-950 shadow-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-amber-800/60 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
            <input 
              type="email" 
              name="email" 
              required 
              value={formData.email} 
              onChange={handleChange}
              placeholder="jane@example.com"
              className="w-full p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-medium text-amber-950 shadow-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-amber-800/60 uppercase tracking-widest mb-1.5 ml-1">Password</label>
            <input 
              type="password" 
              name="password" 
              required 
              minLength="8" 
              value={formData.password} 
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-medium text-amber-950 shadow-sm"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-amber-800/60 uppercase tracking-widest mb-1.5 ml-1">Role</label>
              <select 
                name="role" 
                value={formData.role} 
                onChange={handleChange} 
                className="w-full p-3 bg-amber-50 border border-amber-100 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-bold text-amber-800 shadow-sm cursor-pointer"
              >
                <option value="Admin">Admin</option>
                <option value="Designer">Designer</option>
                <option value="Developer">Developer</option>
                <option value="Tester">Tester</option>
                <option value="Approver">Approver</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-amber-800/60 uppercase tracking-widest mb-1.5 ml-1">Team</label>
              <input 
                type="text" 
                name="team" 
                required 
                value={formData.team} 
                onChange={handleChange} 
                placeholder="e.g. Frontend"
                className="w-full p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all font-medium text-amber-950 shadow-sm"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading || success !== null}
            className={`w-full py-4 px-4 mt-2 text-white bg-amber-500 rounded-2xl shadow-lg shadow-amber-100 hover:bg-amber-600 focus:ring-4 focus:ring-amber-300 font-black transition-all ${
              (loading || success) ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : 'Request Clearance'}
          </button>
        </form>
        
        <div className="text-center text-sm mt-4 text-amber-900/40 font-bold">
          Already have an account?{' '}
          <button 
            onClick={() => onNavigate('login')} 
            className="text-amber-600 hover:text-amber-800 transition-colors focus:outline-none underline decoration-amber-200 underline-offset-4"
          >
            Log in
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
export default function App() {
  const [currentView, setCurrentView] = useState('register');

  return (
    <div className="font-sans text-amber-950 selection:bg-amber-200">
      {currentView === 'register' && <Register onNavigate={setCurrentView} />}
      {currentView === 'login' && <Login onNavigate={setCurrentView} />}
    </div>
  );
}