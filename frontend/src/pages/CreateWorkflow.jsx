import React, { useState } from 'react';
import axios from '../api/axiosConfig';
import { useNavigate, Link } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { SDLC_MODELS } from '../constants/sdlcTemplates';

const CreateWorkflow = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [teamWorkloads, setTeamWorkloads] = useState({});
  const [selectedModel, setSelectedModel] = useState('CUSTOM');
  
  const [formData, setFormData] = useState({
    projectName: '',
    description: '',
    projectStartDate: new Date().toISOString().split('T')[0],
    projectEndDate: '',
    priority: 'Medium',
    stages: [{ name: '', requiredRole: 'Developer', assignedTeams: '', description: '', deadline: '' }]
  });

  React.useEffect(() => {
    const fetchWorkloads = async () => {
      try {
        const res = await axios.get('/workflows/workload/teams');
        setTeamWorkloads(res.data);
      } catch (err) {
        console.error("Failed to load team workloads", err);
      }
    };
    fetchWorkloads();
  }, []);

  const handleStageChange = (index, field, value) => {
    const newStages = [...formData.stages];
    newStages[index][field] = value;
    setFormData({ ...formData, stages: newStages });
  };

  const handleModelChange = (e) => {
    const modelKey = e.target.value;
    setSelectedModel(modelKey);
    
    if (SDLC_MODELS[modelKey]) {
      const modelData = SDLC_MODELS[modelKey];
      setFormData({
        ...formData,
        description: modelData.description || '',
        stages: modelData.stages.map(stage => ({ 
          ...stage, 
          assignedTeams: '', 
          deadline: '' 
        }))
      });
    }
  };

  const addStage = () => {
    setFormData({
      ...formData,
      stages: [...formData.stages, { name: '', requiredRole: 'Developer', assignedTeams: '', description: '', deadline: '' }]
    });
  };

  const removeStage = (indexToRemove) => {
    if (formData.stages.length === 1) return toast.error("You must have at least one stage.");
    setFormData({
      ...formData,
      stages: formData.stages.filter((_, index) => index !== indexToRemove)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 🚀 NEW: Date Guardrails
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Strip time for accurate day comparison
    const startDate = new Date(formData.projectStartDate);
    const endDate = new Date(formData.projectEndDate);

    if (startDate < today) return toast.error("Start date cannot be in the past.");
    if (endDate <= startDate) return toast.error("Target End Date must be after the Start Date.");

    for (let stage of formData.stages) {
      if (!stage.assignedTeams) return toast.error("Please assign a team to every stage.");
      
      const stageDeadline = new Date(stage.deadline);
      if (stageDeadline > endDate) {
        return toast.error(`Stage "${stage.name}" deadline cannot exceed the overall Project End Date.`);
      }
      if (stageDeadline < startDate) {
        return toast.error(`Stage "${stage.name}" deadline cannot be before the Project Start Date.`);
      }
    }

    const missingTeams = formData.stages.some(stage => !stage.assignedTeams);
    if (missingTeams) return toast.error("Please assign a team to every stage.");
    
    setIsSubmitting(true);
    try {
      const formattedStages = formData.stages.map((stage, index) => ({
        ...stage,
        order: stage.order ? parseInt(stage.order) : index + 1, 
        assignedTeams: stage.assignedTeams.split(',').map(t => t.trim()).filter(t => t)
      }));

      const payload = {
        ...formData,
        stages: formattedStages
      };

      await axios.post('/workflows', payload);
      toast.success("Pipeline deployed successfully!", {
        style: { border: '1px solid #f59e0b', color: '#92400e' }
      });
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create workflow");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50/40 p-6 md:p-10 font-sans">
      <Toaster position="top-center" />
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-amber-950 tracking-tight">Deploy Pipeline</h1>
            <p className="text-amber-700/70 mt-1 font-medium text-sm">Initialize a new stage-gated workflow</p>
          </div>
          <Link to="/dashboard" className="text-amber-700 font-bold hover:text-amber-800 bg-amber-100/50 px-4 py-2 rounded-xl transition-colors border border-amber-200/50">
            &larr; Back to Dashboard
          </Link>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Section 1: Core Configuration */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-amber-200/50">
            <h2 className="text-xl font-bold text-amber-900 mb-6 flex items-center gap-2">
              <span className="bg-amber-100 text-amber-700 w-8 h-8 flex items-center justify-center rounded-lg">⚙️</span>
              Core Configuration
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-bold text-amber-800 mb-2 ml-1">Project Name</label>
                <input required type="text" value={formData.projectName} onChange={(e) => setFormData({...formData, projectName: e.target.value})} className="w-full p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 outline-none transition-all" placeholder="e.g., Auth Microservice" />
              </div>

              <div>
                <label className="block text-sm font-bold text-amber-800 mb-2 ml-1">SDLC Methodology</label>
                <select 
                  value={selectedModel}
                  onChange={handleModelChange}
                  className="w-full p-3 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 outline-none bg-amber-50 font-semibold text-amber-700 transition-all"
                >
                  {SDLC_MODELS && Object.keys(SDLC_MODELS).map(key => (
                    <option key={key} value={key}>{SDLC_MODELS[key].name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-amber-800 mb-2 ml-1">Priority Level</label>
                <select value={formData.priority} onChange={(e) => setFormData({...formData, priority: e.target.value})} className="w-full p-3 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 outline-none bg-white font-medium text-amber-900">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-bold text-amber-800 mb-2 ml-1">Project Start Date</label>
                <input required type="date" value={formData.projectStartDate} onChange={(e) => setFormData({...formData, projectStartDate: e.target.value})} className="w-full p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-bold text-amber-800 mb-2 ml-1">Target End Date</label>
                <input required type="date" value={formData.projectEndDate} onChange={(e) => setFormData({...formData, projectEndDate: e.target.value})} className="w-full p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 outline-none transition-all" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-amber-800 mb-2 ml-1">Project Description</label>
              <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 outline-none resize-none transition-all" rows="2" placeholder="Briefly describe the project goals..."></textarea>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-bold text-amber-800 mb-2 ml-1">Team Meeting Link (Optional)</label>
              <div className="relative">
                <span className="absolute left-3 top-3.5 text-amber-400">🔗</span>
                <input 
                  type="url" 
                  placeholder="https://meet.google.com/..." 
                  value={formData.meetLink} 
                  onChange={(e) => setFormData({...formData, meetLink: e.target.value})} 
                  className="w-full pl-9 p-3 bg-amber-50/30 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 outline-none transition-all" 
                />
              </div>
            </div>
          </div>

          {/* Section 2: Pipeline Stages */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-amber-200/50">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-amber-900 flex items-center gap-2">
                <span className="bg-amber-100 text-amber-700 w-8 h-8 flex items-center justify-center rounded-lg">🛤️</span>
                Pipeline Stages
              </h2>
              <button type="button" onClick={addStage} className="text-sm font-bold text-amber-700 bg-amber-50 px-4 py-2 rounded-xl hover:bg-amber-100 transition-colors border border-amber-200">
                + Add Stage
              </button>
            </div>

            <div className="space-y-4">
              {formData.stages.map((stage, index) => (
                <div key={index} className="relative p-5 bg-amber-50/20 border border-amber-100 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center group transition-all hover:border-amber-300">
                  <div className="w-8 h-8 shrink-0 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center font-black text-sm">
                    {index + 1}
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-6 gap-4 w-full items-center">
                    <div className="col-span-1 flex flex-col">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Order</label>
                      <input required type="number" min="1" value={stage.order || index + 1} onChange={(e) => handleStageChange(index, 'order', parseInt(e.target.value))} className="p-2.5 border border-slate-200 rounded-lg text-sm text-center font-bold text-indigo-700 bg-indigo-50" title="Hierarchy Level (e.g., 1, 2, 2, 3)" />
                    </div>
                    <input required type="text" placeholder="Stage Name" value={stage.name} onChange={(e) => handleStageChange(index, 'name', e.target.value)} className="col-span-1 p-2.5 bg-white border border-amber-100 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none w-full transition-all" />
                    
                    <select value={stage.requiredRole} onChange={(e) => handleStageChange(index, 'requiredRole', e.target.value)} className="col-span-1 p-2.5 bg-white border border-amber-100 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none w-full font-semibold text-amber-900">
                      <option value="Manager">Manager</option>
                      <option value="Designer">Designer</option>
                      <option value="Developer">Developer</option>
                      <option value="QA">QA Tester</option>
                      <option value="Admin">Admin</option>
                    </select>

                    <div className="col-span-1 w-full relative">
                      <input required type="text" placeholder="Teams (e.g. Alpha, Beta)" value={stage.assignedTeams} onChange={(e) => handleStageChange(index, 'assignedTeams', e.target.value)} className="p-2.5 border border-slate-200 rounded-lg text-sm w-full" />
                      
                      {stage.assignedTeams && stage.assignedTeams.split(',').map(t => t.trim()).filter(t => t).map(teamName => {
                        const load = teamWorkloads[teamName] || { high: 0, critical: 0, total: 0 };
                        const isCapped = load.critical >= 1 || load.high >= 1;
                        
                        if (isCapped) {
                          return (
                            <div key={teamName} className="absolute -bottom-8 left-0 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded border border-rose-200 z-10 shadow-sm whitespace-nowrap">
                              🚨 {teamName} is maxed out! (1 High/Critical)
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>

                    <input required type="date" value={stage.deadline} onChange={(e) => handleStageChange(index, 'deadline', e.target.value)} className="col-span-1 p-2.5 bg-white border border-amber-100 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none w-full text-amber-900" />
                    
                    <input type="text" placeholder="Goal (e.g. Figma)" value={stage.description} onChange={(e) => handleStageChange(index, 'description', e.target.value)} className="col-span-1 p-2.5 bg-white border border-amber-100 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none w-full transition-all" />
                  </div>

                  <button type="button" onClick={() => removeStage(index)} className="md:opacity-0 group-hover:opacity-100 absolute top-2 right-2 md:relative md:top-0 md:right-0 shrink-0 text-amber-400 hover:text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-all">
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button type="submit" disabled={isSubmitting} className={`px-8 py-4 rounded-2xl font-black text-lg text-white transition-all shadow-lg flex items-center gap-2 ${isSubmitting ? 'bg-amber-200 cursor-not-allowed text-amber-500' : 'bg-amber-500 hover:bg-amber-600 hover:shadow-amber-200 hover:-translate-y-1'}`}>
              {isSubmitting ? 'Deploying...' : '🚀 Deploy Pipeline'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default CreateWorkflow;