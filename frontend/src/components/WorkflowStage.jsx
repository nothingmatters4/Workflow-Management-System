import React, { useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axiosConfig';

const WorkflowStage = ({ workflow, tasks, onRefresh }) => {
  const { user } = useAuth();
  const [isAdvancing, setIsAdvancing] = useState(false);
  
  const currentStageInfo = workflow?.stages?.find(s => s.order === workflow.currentStage);
  
  // Strict UI enforcement
  const isAuthorizedRole = currentStageInfo?.requiredRole === user?.role;
  const allTasksCompleted = tasks?.length > 0 ? tasks.every(t => t.status === 'completed') : false;
  const canAdvance = isAuthorizedRole && allTasksCompleted && !workflow?.isCompleted;

  const handleAdvanceStage = async () => {
    setIsAdvancing(true);
    try {
      await axios.post(`/api/workflows/${workflow._id}/next-stage`);
      toast.success('Clearance granted: Moving to next stage!', {
        style: { border: '1px solid #f59e0b', color: '#92400e' }
      });
      onRefresh(); 
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to advance stage');
    } finally {
      setIsAdvancing(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 bg-white rounded-3xl shadow-sm border border-amber-200/50 transition-all">
      <Toaster position="top-center" reverseOrder={false} />
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h3 className="text-xl font-black text-amber-950 tracking-tight flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-black shrink-0 shadow-sm border border-amber-200/20">
            {currentStageInfo?.order || workflow?.currentStage || '-'}
          </div>
          {currentStageInfo?.name || 'Stage Loading...'}
        </h3>
        
        {currentStageInfo && (
          <div className="flex items-center gap-2 bg-amber-50/50 px-4 py-2 rounded-xl border border-amber-100/50">
            <span className="text-[10px] font-black text-amber-800/40 uppercase tracking-widest">Authority Level:</span>
            <span className="text-sm font-bold text-amber-800">{currentStageInfo.requiredRole}</span>
          </div>
        )}
      </div>
      
      {/* Task List Placeholder Area */}
      <div className="py-12 bg-amber-50/20 border-2 border-dashed border-amber-200/60 rounded-2xl flex flex-col items-center justify-center mb-8">
        <span className="text-4xl mb-2 opacity-20">📋</span>
        <span className="text-amber-900/40 font-bold text-xs uppercase tracking-widest">
          [ Active Task Objectives ]
        </span>
      </div>
      
      {/* Footer & Actions */}
      <div className="border-t border-amber-50 pt-8">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button 
            onClick={handleAdvanceStage}
            disabled={!canAdvance || isAdvancing}
            className={`w-full sm:w-auto px-8 py-3.5 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2
              ${workflow?.isCompleted 
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-not-allowed' 
                : canAdvance 
                  ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-100 hover:shadow-xl hover:-translate-y-0.5 focus:ring-4 focus:ring-amber-500/10' 
                  : 'bg-amber-50 text-amber-200 cursor-not-allowed border border-amber-100/50'
              }`}
          >
            {isAdvancing ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Syncing Phase...
              </>
            ) : workflow?.isCompleted ? (
              <>
                <span className="text-emerald-500">✓</span> Pipeline Optimized
              </>
            ) : (
              <>
                Advance Workflow <span aria-hidden="true" className="ml-1 text-lg">&rarr;</span>
              </>
            )}
          </button>
          
          {/* Dynamic Warning States */}
          {!isAuthorizedRole && !workflow?.isCompleted && (
            <div className="flex items-center gap-3 text-amber-900 bg-amber-50/50 px-5 py-3 rounded-2xl border border-amber-200/50 text-xs font-bold w-full sm:w-auto">
              <span className="bg-amber-200/50 rounded-lg flex items-center justify-center w-7 h-7 shrink-0 text-sm">🔒</span>
              <span className="uppercase tracking-tight">Access Restricted: Needs <strong className="text-amber-600">{currentStageInfo?.requiredRole}</strong> clearance</span>
            </div>
          )}

          {isAuthorizedRole && !allTasksCompleted && !workflow?.isCompleted && (
             <div className="flex items-center gap-3 text-amber-800 bg-amber-50 px-5 py-3 rounded-2xl border border-amber-200 text-xs font-bold w-full sm:w-auto">
               <span className="bg-amber-400 text-white rounded-lg flex items-center justify-center w-7 h-7 shrink-0 text-sm animate-pulse">⏳</span>
               <span className="uppercase tracking-tight">Objectives Incomplete: Verify all tasks to unlock</span>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkflowStage;