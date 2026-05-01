import ProjectChat from '../components/ProjectChat';
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Task & Action States
  const [activeTask, setActiveTask] = useState(null);
  const [artifacts, setArtifacts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadLink, setUploadLink] = useState('');
  const [meetLinkInput, setMeetLinkInput] = useState('');
  const [isEditingMeet, setIsEditingMeet] = useState(false);
  const [projectMembers, setProjectMembers] = useState([]);
  const [projectLead, setProjectLead] = useState(null);

  // Fetch Data
  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        const wfRes = await axios.get('/workflows');
        const currentWf = wfRes.data.find(w => w._id === id);
        
        if (!currentWf) {
          toast.error("Project not found.");
          navigate('/dashboard');
          return;
        }
        setWorkflow(currentWf);

        const currentIndex = currentWf.currentStageIndex || 0;

        if (!currentWf.isCompleted) {
          try {
            if (user.role === 'Admin') {
              // 🚀 ADMIN: Fetch from the global pending queue
              const taskRes = await axios.get(`/tasks/workflow/${currentWf._id}/pending`);
              setActiveTask(taskRes.data?.status === 'Pending' ? taskRes.data : null);
            } else {
              // 🚀 USER: Find your exact stage and only fetch YOUR work
              const currentOrder = currentWf.currentOrderLevel || 1;
              const activeStages = currentWf.stages.filter(s => s.order === currentOrder);
              const myActiveStage = activeStages.find(stage => 
                stage.requiredRole?.toLowerCase() === user.role?.toLowerCase() && 
                stage.assignedTeams?.some(team => team.trim().toLowerCase() === user.team?.trim().toLowerCase())
              );

              if (myActiveStage) {
                const myStageIdx = currentWf.stages.indexOf(myActiveStage);
                const taskRes = await axios.get(`/tasks/workflow/${currentWf._id}/stage/${myStageIdx}`);
                setActiveTask(taskRes.data); // This can be Pending, Approved, or null
              } else {
                setActiveTask(null);
              }
            }
          } catch (err) {
            setActiveTask(null);
          }
        }

        try {
          const histRes = await axios.get(`/tasks/workflow/${currentWf._id}/history`);
          setArtifacts(histRes.data);
        } catch (err) {
          console.error("Failed to load artifacts");
        }

      } catch (err) {
        console.error(err);
        toast.error("Failed to load project data.");
      } finally {
        setLoading(false);
      }
    };

    fetchProjectData();
  }, [id, navigate]);

  const handleAdvance = async () => {
    try {
      const res = await axios.patch(`/workflows/${workflow._id}/advance`);
      setWorkflow(res.data.workflow);
      
      // 🚀 UPGRADED: Instantly check if there is another parallel team's work waiting!
      const nextTaskRes = await axios.get(`/tasks/workflow/${workflow._id}/pending`);
      setActiveTask(nextTaskRes.data?.status === 'Pending' ? nextTaskRes.data : null);
      
      toast.success(res.data.message || "Stage advanced successfully!", {
        style: { border: '1px solid #f59e0b', color: '#92400e' }
      });
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to advance stage.");
    }
  };

  const handleUpdateMeetLink = async () => {
    try {
      const res = await axios.patch(`/workflows/${workflow._id}/meet`, { meetLink: meetLinkInput });
      setWorkflow({ ...workflow, meetLink: res.data.meetLink });
      setIsEditingMeet(false);
      toast.success("Meeting link updated!");
    } catch (err) {
      toast.error("Failed to update meeting link.");
    }
  };

  const handleReject = async () => {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;
    try {
      const res = await axios.patch(`/workflows/${workflow._id}/reject`, { reason });
      setWorkflow(res.data.workflow);
      setActiveTask(null);
      toast.success("Workflow reverted for revisions.");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to reject stage");
    }
  };

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (!uploadFile && !uploadLink) return toast.error("Please provide a file or a link.");
    
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('workflowId', workflow._id);
      formData.append('stageIndex', myStageIndex); 
      formData.append('submittedBy', user._id);
      if (uploadFile) formData.append('submissionFile', uploadFile);
      if (uploadLink) formData.append('linkData', uploadLink);

      const res = await axios.post('/tasks/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.success("Work submitted successfully!");
      setActiveTask(res.data.task); 
      setUploadFile(null);
      setUploadLink('');
    } catch (err) {
      toast.error(err.response?.data?.error || "Submission failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateReport = async () => {
    // Show a loading toast that won't disappear until it's done
    const toastId = toast.loading("🤖 AI is analyzing and writing the report... Please wait.");
    
    try {
      // 🚀 Securely fetch the PDF using Axios (which automatically attaches your auth headers)
      const res = await axios.get(`/workflows/${workflow._id}/generate-report`, {
        responseType: 'blob' // CRITICAL: Tells Axios we are receiving a file, not JSON
      });

      // 🚀 Create a temporary hidden link to trigger the browser's download manager
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${workflow.projectName.replace(/\s+/g, '_')}_Audit_Report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove(); // Cleanup

      toast.success("Executive Report Downloaded!", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate AI report.", { id: toastId });
    }
  };

  if (loading || !workflow) return (
    <div className="min-h-screen bg-amber-50/40 flex flex-col items-center justify-center">
      <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin"></div>
    </div>
  );

const isAdmin = user.role === 'Admin';
  
  // 🚀 UPGRADED: Parallel Logic Checks
  const currentOrder = workflow.currentOrderLevel || 1;
  const activeStages = workflow.stages.filter(s => s.order === currentOrder);
  
  // Find out if the logged-in user belongs to ANY of the currently active stages
  const myActiveStage = activeStages.find(stage => 
    stage.requiredRole?.toLowerCase() === user.role?.toLowerCase() && 
    stage.assignedTeams?.some(team => team.trim().toLowerCase() === user.team?.trim().toLowerCase())
  );

  const isUsersTurn = !!myActiveStage && !workflow.isCompleted;
  
  // We need their specific array index so their file saves to the correct timeline block
  const myStageIndex = myActiveStage ? workflow.stages.indexOf(myActiveStage) : 0;

  return (
    <div className="min-h-screen bg-amber-50/30 p-6 md:p-10 font-sans">
      <Toaster position="top-center" />
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <Link to="/dashboard" className="text-amber-700 font-bold hover:text-amber-800 mb-2 inline-block text-sm">
              &larr; Back to Dashboard
            </Link>
            <h1 className="text-3xl font-black text-amber-950 tracking-tight">{workflow.projectName}</h1>
            <p className="text-amber-800/60 mt-1 font-medium">{workflow.description}</p>
        
            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-amber-700 bg-white border border-amber-100 w-fit px-3 py-1.5 rounded-lg shadow-sm">
              <span>📅</span> 
              Timeline: 
              <span className="text-amber-600 ml-1">
                {new Date(workflow.projectStartDate).toLocaleDateString()} — {new Date(workflow.projectEndDate).toLocaleDateString()}
              </span>
            </div>
          </div>

          

          <div className="flex flex-col items-end gap-2">

            {isAdmin && (
              <Link to={`/admin/logs/${workflow._id}`} className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded border border-slate-700 hover:bg-slate-700 transition-colors shadow-sm mb-2">
                📋 View Audit Logs
              </Link>
            )}

            {workflow.meetLink && !isEditingMeet && (
              <a href={workflow.meetLink.startsWith('http') ? workflow.meetLink : `https://${workflow.meetLink}`} target="_blank" rel="noreferrer" className="bg-amber-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-amber-600 transition-colors flex items-center gap-2 shadow-md shadow-amber-100">
                <span>🎥</span> Join Team Meeting
              </a>
            )}

            {isAdmin && !isEditingMeet && (
              <button onClick={() => { setMeetLinkInput(workflow.meetLink || ''); setIsEditingMeet(true); }} className="text-xs text-amber-400 hover:text-amber-600 font-bold transition-colors">
                {workflow.meetLink ? '✎ Edit Meeting Link' : '+ Add Meeting Link'}
              </button>
            )}

            {isAdmin && isEditingMeet && (
              <div className="flex items-center gap-2 bg-white p-2 border border-amber-200 rounded-xl shadow-sm">
                <input
                  type="url"
                  value={meetLinkInput}
                  onChange={(e) => setMeetLinkInput(e.target.value)}
                  placeholder="Paste G-Meet link..."
                  className="p-2 w-48 text-sm outline-none bg-amber-50/30 rounded-lg"
                />
                <button onClick={handleUpdateMeetLink} className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-600 transition-colors">
                  Save
                </button>
                <button onClick={() => setIsEditingMeet(false)} className="text-amber-400 hover:text-amber-600 font-bold text-sm px-2">✕</button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Vertical Timeline */}
          <div className="lg:col-span-4 bg-white p-6 rounded-3xl shadow-sm border border-amber-100 h-fit">
            <h2 className="text-lg font-bold text-amber-900 mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">⏳</span>
              Project Timeline
            </h2>
            
            <div className="relative border-l-2 border-amber-100 ml-4 space-y-8 py-2">
              {workflow.stages.map((stage, index) => {
                const isPassed = stage.order < currentOrder || workflow.isCompleted;
                const isCurrent = stage.order === currentOrder && !workflow.isCompleted;
                
                let deadlineText = "No deadline";
                let isDelayed = false;
                if (stage.deadline) {
                  const dDate = new Date(stage.deadline);
                  deadlineText = dDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
                  if (isCurrent && dDate < new Date()) isDelayed = true;
                }

                return (
                  <div key={index} className="relative pl-6">
                    <span className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm ${
                      isPassed ? 'bg-emerald-500' : 
                      isCurrent ? (isDelayed ? 'bg-rose-500 animate-pulse' : 'bg-amber-500 ring-4 ring-amber-50') : 
                      'bg-amber-100'
                    }`}></span>
                    
                    <div className="flex flex-col">
                      <div className="flex items-center justify-between">
                        <h3 className={`font-bold text-sm ${isCurrent ? 'text-amber-700' : 'text-amber-950'}`}>
                           {/* 🚀 UPGRADED: Show Order number, not Array index */}
                           {stage.order}. {stage.name} 
                        </h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isDelayed ? 'bg-rose-100 text-rose-700' : 'bg-amber-50 text-amber-600 border border-amber-100'
                        }`}>
                          {deadlineText}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-amber-800/50 mt-1">
                        Team: <span className="text-amber-900 font-semibold">
                          {Array.isArray(stage.assignedTeams) ? stage.assignedTeams.join(', ') : (stage.assignedTeams || stage.assignedTeam || 'Unassigned')}
                        </span> ({stage.requiredRole})
                      </p>
                      
                      {isCurrent && (
                        <div className="mt-2 text-[11px] font-bold text-amber-700 bg-amber-50 inline-block px-2 py-1 rounded w-fit border border-amber-100 uppercase tracking-tighter">
                          ▶ Active Phase
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Action Center */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Rejection Banner */}
            {workflow.rejectionReason && !workflow.isCompleted && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl shadow-sm flex items-start gap-3">
                <span className="text-xl">💡</span>
                <div>
                  <h3 className="font-bold text-amber-900 text-sm">Revision Requested</h3>
                  <p className="text-sm text-amber-800/80 mt-1"><strong>Feedback:</strong> {workflow.rejectionReason}</p>
                </div>
              </div>
            )}

            {/* Current Stage Action Panel */}
            <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-amber-100">
              <h2 className="text-xl font-black text-amber-950 mb-6">Action Center</h2>
              
              {workflow.isCompleted ? (
                <div className="text-center py-10 bg-emerald-50 rounded-2xl border border-emerald-100 flex flex-col items-center">
                  <span className="text-4xl mb-3 block">🏁</span>
                  <h3 className="font-bold text-emerald-800">Pipeline Completed</h3>
                  <p className="text-sm text-emerald-600 mb-6">This project has successfully passed all quality gates.</p>
                  
                  {/* 🚀 NEW: AI Report Generation Button */}
                  {isAdmin && (
                    <button 
                      onClick={handleGenerateReport}
                      className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md flex items-center gap-2 text-sm"
                    >
                      <span>✨</span> Generate Executive Report
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {isAdmin && activeTask && (
                    <div className="mb-8 p-6 bg-amber-50/50 border border-amber-200 rounded-2xl">
                      <h3 className="font-bold text-amber-900 text-sm mb-4 flex items-center gap-2">
                        <span className="bg-amber-200 w-6 h-6 rounded-full flex items-center justify-center text-xs">🔍</span>
                        Verification Required
                      </h3>
                      <div className="bg-white p-4 rounded-xl border border-amber-100 mb-6 shadow-sm">
                        <span className="text-xs font-bold text-amber-700/50 uppercase block mb-2">Submitted Artifact</span> 
                        <a 
                            href={`http://localhost:5000${activeTask.submissionData}`} 
                            download={activeTask.submissionData.split('/').pop()} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-sm font-bold text-indigo-600 hover:underline bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100"
                          >
                            ⬇️ Download Pending File
                          </a>
                      </div>
                      <div className="flex gap-3">
                        <button onClick={handleAdvance} className="flex-1 bg-amber-500 text-white py-3 rounded-xl font-bold text-sm hover:bg-amber-600 transition-all shadow-md shadow-amber-100">Approve & Advance</button>
                        <button onClick={handleReject} className="flex-1 bg-white border border-amber-200 text-amber-700 py-3 rounded-xl font-bold text-sm hover:bg-amber-50 transition-all">Request Revisions</button>
                      </div>
                    </div>
                  )}

                  {isUsersTurn && !isAdmin && !activeTask && (
                    <form onSubmit={handleSubmitWork} className="space-y-5 bg-amber-50/30 p-6 rounded-2xl border border-amber-100">
                      <div>
                        <label className="block text-sm font-bold text-amber-900 mb-2">Upload File</label>
                        <input type="file" onChange={(e) => setUploadFile(e.target.files[0])} className="w-full text-sm text-amber-700 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:font-bold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200 border border-amber-200 rounded-xl bg-white" />
                      </div>
                      <div className="text-center text-[10px] font-black text-amber-300 uppercase tracking-[0.2em]">OR</div>
                      <div>
                        <label className="block text-sm font-bold text-amber-900 mb-2">Paste Link</label>
                        <input type="url" value={uploadLink} onChange={(e) => setUploadLink(e.target.value)} placeholder="https://github.com/..." className="w-full p-3.5 bg-white border border-amber-200 rounded-xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 text-sm" />
                      </div>
                      <button type="submit" disabled={isSubmitting} className="w-full mt-2 bg-amber-500 hover:bg-amber-600 text-white font-black py-4 rounded-xl transition-all shadow-lg shadow-amber-100">
                        {isSubmitting ? 'Uploading...' : '🚀 Submit Stage Work'}
                      </button>
                    </form>
                  )}

                  {isUsersTurn && !isAdmin && activeTask?.status === 'Pending' && (
                    <div className="text-center py-12 bg-amber-50 rounded-2xl border border-amber-100">
                      <span className="text-4xl mb-3 block animate-bounce">🐝</span>
                      <h3 className="font-bold text-amber-900">Work Pending Review</h3>
                      <p className="text-sm text-amber-800/60">Your submission is being verified by the network administrator.</p>
                    </div>
                  )}

                  {/* 🚀 NEW: Shows when Admin approved them, but Tester is still working! */}
                  {isUsersTurn && !isAdmin && activeTask?.status === 'Approved' && (
                    <div className="text-center py-12 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <span className="text-4xl mb-3 block">✅</span>
                      <h3 className="font-bold text-emerald-900">Task Approved</h3>
                      <p className="text-sm text-emerald-700/80">Great job! Waiting for other parallel teams to finish before the pipeline advances.</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Historical Artifacts Library */}
            {artifacts.length > 0 && (
              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-amber-100">
                <h2 className="text-xl font-bold text-amber-950 mb-6 flex items-center gap-2">
                  <span className="bg-amber-100 w-8 h-8 rounded-lg flex items-center justify-center">📚</span>
                  Project Artifacts
                </h2>
                <div className="space-y-3">
                  {artifacts.map((artifact) => (
                    <div key={artifact._id} className="flex justify-between items-center text-sm bg-amber-50/30 p-4 rounded-2xl border border-amber-50 hover:border-amber-200 transition-colors">
                      <div>
                        <span className="font-bold text-amber-700 mr-2">Phase {artifact.stageIndex + 1}:</span>
                        <span className="text-amber-950 font-semibold">{workflow.stages[artifact.stageIndex]?.name}</span>
                        <span className="text-[10px] text-amber-700/50 ml-2 block sm:inline mt-1 sm:mt-0 font-bold">BY {artifact.submittedBy?.name || 'Deleted User'}</span>
                      </div>
                      <a href={artifact.submissionData?.startsWith('http') ? artifact.submissionData : `http://localhost:5000${artifact.submissionData}`} target="_blank" rel="noreferrer" className="px-4 py-2 bg-white border border-amber-200 hover:bg-amber-500 hover:text-white hover:border-amber-500 text-amber-700 rounded-lg text-xs font-bold transition-all shadow-sm">
                        {artifact.submissionData?.includes('uploads/') ? 'Download' : 'View'}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 border-t border-amber-100 pt-8">
              <ProjectChat 
                projectId={workflow._id} 
                user={user} 
                projectMembers={projectMembers} 
                projectLead={projectLead} 
              />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}