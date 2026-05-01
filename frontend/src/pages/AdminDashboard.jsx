import React, { useEffect, useState } from 'react';
import axios from '../api/axiosConfig';
import { Link } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  // NEW: Provisioning State
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Developer', team: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/users');
      setUsers(res.data);
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (userId, field, value) => {
    try {
      // Optimistically update UI
      setUsers(users.map(u => u._id === userId ? { ...u, [field]: value } : u));
      
      // Send to backend
      await axios.patch(`/users/${userId}`, { [field]: value });
      toast.success("User updated successfully");
    } catch (error) {
      toast.error("Failed to update user");
      fetchUsers(); // Revert on failure
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center space-y-4 font-sans">
      <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      <div className="text-slate-500 font-medium animate-pulse">Loading Workforce Data...</div>
    </div>
  );

  const handleProvisionUser = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post('/users/provision', newUser);
      alert("✅ User created! Their default password is: Welcome@123");
      setShowModal(false);
      setNewUser({ name: '', email: '', role: 'Developer', team: '' });
      fetchUsers(); // Refresh the table
    } catch (error) {
      alert(error.response?.data?.error || "Failed to provision user");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10 font-sans">
      <Toaster position="top-center" />
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Workforce Management</h1>
            <p className="text-gray-500 mt-1">Manage user roles and team assignments</p>
          </div>
          <div className="flex gap-4 items-center">
            <button 
              onClick={() => setShowModal(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-indigo-700 transition-all shadow-md"
            >
              + Provision User
            </button>
            <Link to="/dashboard" className="text-indigo-600 font-bold hover:underline">
              &larr; Back to Pipelines
            </Link>
          </div>
        </header>

        {/* Users Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="p-5 pl-6 font-bold">Name</th>
                  <th className="p-5 font-bold">Email</th>
                  <th className="p-5 font-bold">Role</th>
                  <th className="p-5 pr-6 font-bold">Team Segment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-5 pl-6">
                      <div className="font-bold text-slate-800 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs shrink-0">
                          {u.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        {u.name}
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="text-slate-500 text-sm font-medium">{u.email}</div>
                    </td>
                    
                    {/* Role Dropdown */}
                    <td className="p-5">
                      <select 
                        value={u.role || ''} 
                        onChange={(e) => handleUpdateUser(u._id, 'role', e.target.value)}
                        className="w-full sm:w-auto px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none pr-10 relative cursor-pointer group-hover:border-indigo-200"
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                          backgroundRepeat: 'no-repeat',
                          backgroundPosition: 'right 0.75rem center',
                          backgroundSize: '1rem'
                        }}
                      >
                        <option value="Admin">Admin</option>
                        <option value="Designer">Designer</option>
                        <option value="Developer">Developer</option>
                        <option value="QA">QA Tester</option>
                        <option value="Manager">Manager</option>
                      </select>
                    </td>

                    {/* Team Input */}
                    <td className="p-5 pr-6">
                      <input 
                        type="text" 
                        value={u.team || ''} 
                        placeholder="e.g. Design-Alpha"
                        onBlur={(e) => handleUpdateUser(u._id, 'team', e.target.value)}
                        onChange={(e) => setUsers(users.map(user => user._id === u._id ? { ...user, team: e.target.value } : user))}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder-slate-400 group-hover:border-indigo-200"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Empty State fallback */}
          {users.length === 0 && !loading && (
            <div className="text-center py-12 px-4">
              <span className="text-4xl mb-3 block">👥</span>
              <h3 className="text-sm font-bold text-slate-900">No Users Found</h3>
              <p className="text-sm text-slate-500 mt-1">There are no team members in the system yet.</p>
            </div>
          )}
        </div>

      </div>
      {/* PROVISION USER MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md transform transition-all">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">Provision New Employee</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full w-8 h-8 flex items-center justify-center">✕</button>
            </div>
            
            <form onSubmit={handleProvisionUser} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
                <input required type="text" value={newUser.name} onChange={(e) => setNewUser({...newUser, name: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Company Email</label>
                <input required type="email" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Role</label>
                  <select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                    <option value="Manager">Manager</option>
                    <option value="Designer">Designer</option>
                    <option value="Developer">Developer</option>
                    <option value="QA">QA Tester</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Assigned Team</label>
                  <input required type="text" placeholder="e.g. Dev-Beta" value={newUser.team} onChange={(e) => setNewUser({...newUser, team: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 mt-2 text-sm text-amber-800">
                <strong>Note:</strong> User will be created with the default password: <code className="font-bold bg-amber-100 px-1 rounded">password123</code>
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full mt-6 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors">
                {isSubmitting ? 'Provisioning...' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;