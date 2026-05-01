import React, { useEffect, useState } from 'react';
import axios from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';

// 🚀 UPDATED: WorkflowCard now accepts 'isAdmin' prop
const WorkflowCard = ({ workflow, isAdmin }) => {
  // 🚀 UPGRADED: Parallel Progress Math
  const currentOrder = workflow.currentOrderLevel || 1;
  
  // Find all unique order levels (e.g., [1, 2, 2, 3] becomes [1, 2, 3])
  const uniqueOrders = [...new Set(workflow.stages?.map(s => s.order) || [1])].sort((a, b) => a - b);
  const totalPhases = uniqueOrders.length;
  
  // The index of the current order tells us exactly how many phases are fully completed
  const completedPhases = uniqueOrders.indexOf(currentOrder);
  const safeCompletedPhases = completedPhases === -1 ? 0 : completedPhases;

  let progressPercent = 0;
  if (workflow.isCompleted) {
    progressPercent = 100;
  } else if (totalPhases > 0) {
    progressPercent = Math.round((safeCompletedPhases / totalPhases) * 100);
  }

  // Get the names of ALL currently active parallel stages
  const activeStages = workflow.stages?.filter(s => s.order === currentOrder) || [];
  const activeStageNames = activeStages.map(s => s.name).join(' & ') || 'Active';

  return (
    <div className={`block p-6 rounded-3xl shadow-sm border transition-all duration-300 hover:shadow-md hover:-translate-y-1 ${
        workflow.isCompleted 
          ? 'bg-emerald-50/40 border-emerald-100' 
          : 'bg-white border-amber-200/50 hover:border-amber-300'
      }`}
    >
      <Link to={`/project/${workflow._id}`} className="block">
        <div className="flex justify-between items-start mb-4">
          <div>
            {/* 🚀 NEW: Priority Badge next to title */}
            <h2 className="text-xl font-bold text-amber-950 flex flex-wrap items-center gap-2">
              {workflow.projectName}
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wide ${
                workflow.priority === 'Critical' ? 'bg-rose-100 text-rose-700 border border-rose-200' : 
                workflow.priority === 'High' ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}>
                {workflow.priority?.toUpperCase() || 'MEDIUM'}
              </span>
            </h2>
            <p className="text-sm font-medium text-amber-700/70 mt-1 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-[10px]">👤</span>
              Lead: {workflow.createdBy?.name || 'Admin'}
            </p>
          </div>
          <div className={`px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 max-w-[60%] sm:max-w-[70%] ${
          workflow.isCompleted 
            ? 'bg-emerald-100 text-emerald-800' 
            : 'bg-amber-100 text-amber-800'
        }`}>
          {workflow.isCompleted && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>}
          {!workflow.isCompleted && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0"></span>}
          
          {/* 🚀 UPGRADED: Added truncate so long parallel names don't break the UI */}
          <span className="truncate">
            {workflow.isCompleted ? "Completed" : `Phase ${currentOrder}: ${activeStageNames}`}
          </span>
        </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-2 font-bold text-amber-900/60">
            <span>Overall Progress</span>
            <span className={workflow.isCompleted ? 'text-emerald-600' : 'text-amber-600'}>
              {workflow.isCompleted ? 100 : progressPercent}%
            </span>
          </div>
          <div className="w-full bg-amber-100/50 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${workflow.isCompleted ? 'bg-emerald-500' : 'bg-amber-500'}`} 
              style={{ width: `${workflow.isCompleted ? 100 : progressPercent}%` }}
            ></div>
          </div>
        </div>
      </Link>

      {/* 🚀 NEW: Admin "View Logs" Button isolated from the main Link wrapper */}
      {isAdmin && (
        <div className="mt-4 pt-4 border-t border-amber-100/50 flex justify-end">
          <Link to={`/admin/logs/${workflow._id}`} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg transition-colors shadow-sm">
            📋 View Audit Logs
          </Link>
        </div>
      )}
    </div>
  );
};


/**
 * MAIN DASHBOARD (AMBER THEME)
 */
export default function Dashboard() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  // 🚀 NEW: Tab State
  const [activeTab, setActiveTab] = useState('active'); 
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWorkflows = async () => {
      try {
        const res = await axios.get('/workflows'); 
        setWorkflows(res.data);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false); 
      }
    };
    fetchWorkflows();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) return (
    <div className="min-h-screen bg-amber-50/40 flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin"></div>
      <div className="text-amber-700 font-medium animate-pulse">Syncing with Workflow Engine...</div>
    </div>
  );

  // 🚀 NEW: Filter logic for the Tabs
  const activeWorkflows = workflows.filter(w => !w.isCompleted);
  const archivedWorkflows = workflows.filter(w => w.isCompleted);
  const displayWorkflows = activeTab === 'active' ? activeWorkflows : archivedWorkflows;

  return (
    <div className="min-h-screen bg-amber-50/40 p-6 md:p-10 font-sans">
      <Toaster position="top-center" />
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 bg-white p-6 rounded-3xl shadow-sm border border-amber-100">
          <div>
            <h1 className="text-3xl font-black text-amber-950 tracking-tight">Project Pipelines</h1>
            <p className="text-amber-700/70 mt-1.5 font-medium text-sm">Manage and track stage-controlled automation</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full md:w-auto border-t sm:border-t-0 border-amber-50 pt-4 sm:pt-0">
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-lg">
                  {user?.role?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-950">{user?.role || 'User'}</p>
                  <p className="text-xs font-medium text-amber-700 bg-amber-50 inline-block px-2 py-0.5 rounded-full mt-0.5 border border-amber-100">
                    {user?.team || 'No Team'}
                  </p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="text-sm font-bold text-amber-600 hover:text-rose-600 transition-colors bg-amber-50 hover:bg-rose-50 px-3 py-1.5 rounded-lg border border-amber-200 hover:border-rose-200 sm:hidden"
              >
                Logout
              </button>
            </div>

            <div className="hidden sm:block w-px h-10 bg-amber-100"></div>

            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              {user?.role === 'Admin' && (
                <>
                  <Link to="/admin/users" className="flex-1 sm:flex-none bg-white text-amber-800 border border-amber-200 px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-amber-50 transition-all shadow-sm text-center">
                    👥 Users
                  </Link>
                  <Link to="/create-workflow" className="flex-1 sm:flex-none bg-amber-500 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-amber-600 transition-all shadow-md shadow-amber-100 text-center">
                    + New Project
                  </Link>
                </>
              )}
              
              <Link to="/profile" className="flex-1 sm:flex-none text-sm font-bold text-amber-700 hover:text-amber-900 transition-colors bg-white hover:bg-amber-50 px-4 py-2.5 rounded-xl border border-amber-200 hover:border-amber-300 text-center shadow-sm">
                Change Password
              </Link>

              <button onClick={handleLogout} className="flex-1 sm:flex-none text-sm font-bold text-amber-600 hover:text-rose-600 transition-colors bg-amber-50/50 hover:bg-rose-50 px-4 py-2.5 rounded-xl border border-amber-200 hidden sm:block">
                Logout
              </button>
            </div>
            
          </div>
        </header>

        {/* 🚀 NEW: Tab Navigation Menu */}
        <div className="flex gap-6 mb-6 border-b border-amber-200/50 pb-2">
          <button 
            onClick={() => setActiveTab('active')} 
            className={`font-bold pb-2 px-2 transition-colors ${activeTab === 'active' ? 'text-amber-800 border-b-2 border-amber-800' : 'text-amber-700/50 hover:text-amber-700'}`}
          >
            🚀 Active Pipelines ({activeWorkflows.length})
          </button>
          <button 
            onClick={() => setActiveTab('archived')} 
            className={`font-bold pb-2 px-2 transition-colors ${activeTab === 'archived' ? 'text-emerald-700 border-b-2 border-emerald-700' : 'text-amber-700/50 hover:text-amber-700'}`}
          >
            📁 Completed Projects ({archivedWorkflows.length})
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayWorkflows.length === 0 ? (
            <div className="col-span-1 md:col-span-2 text-center py-24 bg-white border-2 border-dashed border-amber-200 rounded-3xl">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-lg font-bold text-amber-900 mb-1">No Pipelines Here</h3>
              <p className="text-amber-700/60 text-sm">No workflows found for this category.</p>
            </div>
          ) : (
            displayWorkflows.map((workflow) => (
              <WorkflowCard 
                key={workflow._id} 
                workflow={workflow} 
                isAdmin={user?.role === 'Admin'} // 🚀 NEW: Passing Admin check to the card
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}