import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GitCommit, ShieldCheck, Activity, Clock } from 'lucide-react';

// Reusable Auth Layout wrapper (Amber Theme)
const AuthLayout = ({ children, title, subtitle }) => (
  <div className="min-h-screen bg-white flex selection:bg-amber-100 selection:text-amber-900">
    <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 xl:px-24 relative z-10 py-10">
      <div className="w-full max-w-sm mx-auto">
        <div className="flex items-center gap-3 mb-8 xl:mb-12">
          <div className="bg-gradient-to-br from-amber-500 to-orange-500 p-2.5 rounded-2xl shadow-lg shadow-amber-200">
            <GitCommit className="w-5 h-5 xl:w-6 xl:h-6 text-white" />
          </div>
          <span className="font-black text-xl xl:text-2xl tracking-tight text-slate-900">Workflow<span className="text-amber-600">.io</span></span>
        </div>
        <h2 className="text-3xl xl:text-4xl font-black text-slate-900 tracking-tight leading-tight">{title}</h2>
        <p className="text-slate-500 mt-2 xl:mt-3 mb-8 xl:mb-10 font-medium text-base xl:text-lg leading-relaxed">{subtitle}</p>
        {children}
      </div>
    </div>
    
    <div className="hidden lg:flex flex-1 relative overflow-hidden flex-col justify-center p-12 xl:p-24">
      <div className="absolute inset-0 bg-amber-950">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,_rgba(245,158,11,0.3)_0%,_transparent_50%),radial-gradient(circle_at_70%_70%,_rgba(251,146,60,0.2)_0%,_transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20"></div>
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, type: "spring" }} className="relative z-10 max-w-lg xl:max-w-xl">
        <h3 className="text-4xl xl:text-5xl font-black text-white mb-4 xl:mb-6 leading-tight tracking-tight">The new standard for team orchestration.</h3>
        <p className="text-amber-200/70 text-lg xl:text-xl mb-8 xl:mb-12 leading-relaxed font-medium">Enforce strict quality gates, automate phase transitions, and keep your software lifecycle perfectly synchronized.</p>
        
        <div className="grid grid-cols-2 gap-4 xl:gap-6">
          <div className="bg-white/5 backdrop-blur-xl p-6 xl:p-8 rounded-[1.5rem] xl:rounded-[2rem] border border-white/10 hover:bg-white/10 transition-colors group">
             <div className="w-10 h-10 xl:w-12 xl:h-12 bg-amber-500/20 rounded-xl xl:rounded-2xl flex items-center justify-center mb-4 xl:mb-6 group-hover:scale-110 transition-transform"><ShieldCheck className="w-5 h-5 xl:w-6 xl:h-6 text-amber-300" /></div>
             <h4 className="text-white font-bold text-base xl:text-lg mb-1 xl:mb-2">Absolute Control</h4>
             <p className="text-slate-400 text-xs xl:text-sm leading-relaxed">Granular RBAC ensures only authorized roles advance the pipeline.</p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl p-6 xl:p-8 rounded-[1.5rem] xl:rounded-[2rem] border border-white/10 hover:bg-white/10 transition-colors group">
             <div className="w-10 h-10 xl:w-12 xl:h-12 bg-orange-500/20 rounded-xl xl:rounded-2xl flex items-center justify-center mb-4 xl:mb-6 group-hover:scale-110 transition-transform"><Activity className="w-5 h-5 xl:w-6 xl:h-6 text-orange-300" /></div>
             <h4 className="text-white font-bold text-base xl:text-lg mb-1 xl:mb-2">Fluid Momentum</h4>
             <p className="text-slate-400 text-xs xl:text-sm leading-relaxed">Automated stage unlocking keeps teams moving without friction.</p>
          </div>
        </div>
      </motion.div>
    </div>
  </div>
);

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    console.log("1. Login button clicked"); 
    
    try {
      console.log("2. Attempting to call login function with:", email);
      await login(email, password); 
      
      console.log("3. Login successful, attempting navigation...");
      navigate('/dashboard'); 
    } catch (err) {
      console.error("4. Login Error caught:", err);
      alert(err.response?.data?.error || "Login Failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Log in" subtitle="Enter your credentials to access the internal orchestration network.">
      <form onSubmit={handleSubmit} className="space-y-4 xl:space-y-6">
        <div>
          <label className="block text-[10px] xl:text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 xl:mb-2">Corporate Email</label>
          <input 
            type="email" placeholder="Work Email" required 
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3.5 xl:p-4 bg-slate-50 border border-slate-200 rounded-xl xl:rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 focus:bg-white transition-all font-bold text-slate-900 shadow-sm text-sm xl:text-base"
          />
        </div>
        <div>
          <div className="flex justify-between items-center mb-1.5 xl:mb-2">
            <label className="block text-[10px] xl:text-xs font-black text-slate-400 uppercase tracking-widest">Access Phrase</label>
            <a href="#" className="text-[10px] xl:text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors">Forgot?</a>
          </div>
          <input 
            type="password" placeholder="••••••••" required 
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3.5 xl:p-4 bg-slate-50 border border-slate-200 rounded-xl xl:rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 focus:bg-white transition-all font-bold text-slate-900 shadow-sm text-sm xl:text-base"
          />
        </div>
        <button 
          disabled={isLoading}
          className={`w-full text-white p-3.5 xl:p-4 rounded-xl xl:rounded-2xl font-black transition-all flex items-center justify-center gap-2 xl:gap-3 mt-2 xl:mt-4 text-base xl:text-lg ${
            isLoading ? 'bg-amber-400 cursor-wait' : 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-200/50 hover:shadow-xl hover:shadow-amber-400/50 hover:-translate-y-0.5'
          }`}
        >
          {isLoading ? <Clock className="w-4 h-4 xl:w-5 xl:h-5 animate-spin" /> : 'Authenticate'}
        </button>
      </form>
      <p className="text-center text-xs xl:text-sm font-bold text-slate-400 mt-8 xl:mt-10">
        New contractor? <Link to="/register" className="text-amber-600 hover:underline">Request clearance</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;