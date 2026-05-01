import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from '../api/axiosConfig';

export default function AuditLogs() {
  const { id } = useParams();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axios.get(`/workflows/${id}/logs`);
        setLogs(res.data);
      } catch (err) {
        console.error("Failed to fetch logs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [id]);

  if (loading) return <div className="p-10 text-center font-bold text-slate-500">Loading Audit Trail...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 font-sans">
      <Link to="/dashboard" className="text-indigo-600 font-bold hover:underline mb-6 inline-block text-sm">
        &larr; Back to Dashboard
      </Link>
      <h1 className="text-3xl font-black text-slate-900 mb-8">Security Audit Logs</h1>
      
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {logs.length === 0 ? (
          <div className="p-8 text-center text-slate-500 font-bold">No logs found for this project.</div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {logs.map((log, index) => (
              <li key={index} className="p-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row gap-2 sm:gap-4 justify-between sm:items-center">
                <div>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase tracking-wider">{log.action}</span>
                  <p className="text-sm text-slate-800 mt-2 font-medium">{log.stage}</p>
                </div>
                <div className="text-right flex flex-col sm:items-end">
                  <span className="text-xs font-bold text-slate-500">{log.user?.name || 'System'} ({log.user?.role || 'Auto'})</span>
                  <span className="text-[10px] text-slate-400 font-semibold">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}