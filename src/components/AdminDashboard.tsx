import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, X, Shield, Database, Clock, User, Trash2, LayoutGrid, ListChecks, Users, BarChart3, Search, Eye, EyeOff } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { cn } from '../lib/utils';

type Tab = 'pending' | 'all';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('pending');
  const [datasets, setDatasets] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [statsRes, dsRes] = await Promise.all([
        apiFetch('/api/admin/stats'),
        apiFetch(activeTab === 'pending' ? '/api/admin/pending-datasets' : '/api/admin/all-datasets')
      ]);

      if (!statsRes.ok || !dsRes.ok) {
          if (statsRes.status === 403) throw new Error("Admin access required");
          throw new Error("Failed to fetch admin data");
      }

      setStats(await statsRes.json());
      setDatasets(await dsRes.json());
    } catch (err: any) {
      setError(err.message);
      if (err.message.includes("Admin")) {
          setTimeout(() => navigate('/dashboard'), 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, navigate]);

  const handleReview = async (id: string, status: 'approved' | 'rejected' | 'pending') => {
    try {
      const res = await apiFetch(`/api/admin/datasets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error("Failed to update status");
      
      // Update local state
      if (activeTab === 'pending') {
        setDatasets(prev => prev.filter(ds => ds.id !== id));
      } else {
        setDatasets(prev => prev.map(ds => ds.id === id ? { ...ds, status } : ds));
      }
      
      // Refresh stats
      const statsRes = await apiFetch('/api/admin/stats');
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleVisibility = async (id: string, visibility: 'public' | 'private') => {
    try {
      const res = await apiFetch(`/api/admin/datasets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ visibility })
      });
      if (!res.ok) throw new Error("Failed to update visibility");
      
      setDatasets(prev => prev.map(ds => ds.id === id ? { ...ds, visibility } : ds));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to PERMANENTLY delete this dataset? This action cannot be undone.")) return;

    try {
      const res = await apiFetch(`/api/admin/datasets/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error("Failed to delete dataset");
      
      setDatasets(prev => prev.filter(ds => ds.id !== id));
      
      const statsRes = await apiFetch('/api/admin/stats');
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredDatasets = datasets.filter(ds => 
    (ds.name || ds.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (ds.author || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="p-20 text-center font-bold text-dc-blue uppercase tracking-widest animate-pulse">Loading Admin System...</div>;
  if (error) return <div className="p-20 text-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      {/* Design 2: Modern Admin Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 mb-16 px-4">
        <header className="flex items-center gap-8">
          <div className="w-20 h-20 rounded-[28px] bg-dc-blue text-white flex items-center justify-center border-4 border-white shadow-2xl relative shrink-0 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-dc-blue to-dc-light-blue opacity-50 transition-opacity group-hover:opacity-80" />
            <Shield size={32} className="relative z-10" />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-black text-dc-blue italic tracking-tighter leading-none mb-3">
              Admin / NEXUS Control
            </h1>
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em]">Institutional Repository Governance</p>
          </div>
        </header>

        <div className="flex items-center gap-4">
            <Link to="/dashboard" className="px-8 py-4 bg-white border border-slate-100 text-dc-blue font-black rounded-2xl uppercase text-[10px] tracking-[0.2em] hover:bg-slate-50 transition-all shadow-sm active:scale-95 flex items-center gap-3">
                <ArrowLeft size={16} /> My Terminal
            </Link>
        </div>
      </div>

      {/* Stats Cards: Design 2 Style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
        <StatCard 
            icon={<Database />} 
            label="Vector / Index" 
            value={stats?.totalDatasets || 0} 
            color="blue"
        />
        <StatCard 
            icon={<Clock />} 
            label="Awaiting / Logic" 
            value={stats?.pendingDatasets || 0} 
            color="amber"
            highlight={stats?.pendingDatasets > 0}
        />
        <StatCard 
            icon={<ListChecks />} 
            label="Verified / Nodes" 
            value={stats?.approvedDatasets || 0} 
            color="green"
        />
        <StatCard 
            icon={<Users />} 
            label="Active / Curators" 
            value={stats?.totalUsers || 0} 
            color="purple"
        />
      </div>

      {/* Tabs and Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 mb-12 px-4">
        <div className="flex bg-slate-100/50 backdrop-blur-md p-1.5 rounded-[24px] w-fit border border-slate-100 shadow-inner">
            <button 
                onClick={() => setActiveTab('pending')}
                className={cn(
                  "px-8 py-3.5 rounded-[20px] text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 italic",
                  activeTab === 'pending' ? "bg-white text-dc-blue shadow-lg shadow-dc-blue/10" : "text-slate-400 hover:text-slate-600"
                )}
            >
                <Clock size={16} /> Pending Queue
                {stats?.pendingDatasets > 0 && (
                    <span className="w-2 h-2 bg-amber-500 rounded-full animate-ping" />
                )}
            </button>
            <button 
                onClick={() => setActiveTab('all')}
                className={cn(
                  "px-8 py-3.5 rounded-[20px] text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 italic",
                  activeTab === 'all' ? "bg-white text-dc-blue shadow-lg shadow-dc-blue/10" : "text-slate-400 hover:text-slate-600"
                )}
            >
                <LayoutGrid size={16} /> Global Matrix
            </button>
        </div>

        <div className="relative group max-w-md w-full">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-dc-blue transition-colors" size={20} />
            <input 
                type="text" 
                placeholder="Search matrix by identifier..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-16 pr-6 py-4 bg-white border border-slate-200 rounded-[28px] focus:ring-4 focus:ring-dc-blue/5 outline-none transition-all shadow-sm font-black text-xs uppercase tracking-widest placeholder:text-slate-200"
            />
        </div>
      </div>

      {/* Datasets Table: Design 2 Aesthetic */}
      <div className="bg-white border border-slate-200 rounded-[40px] overflow-hidden shadow-sm p-4 md:p-8 min-h-[600px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              <tr className="text-slate-300 uppercase text-[9px] font-black tracking-[0.3em]">
                <th className="px-8 py-6">Module Identity</th>
                <th className="px-8 py-6">Lead Curator</th>
                <th className="px-8 py-6 text-center">Protocol Status</th>
                <th className="px-8 py-6 text-right">System Control</th>
              </tr>
            </thead>
            <tbody className="text-[10px]">
              <AnimatePresence mode="popLayout">
              {filteredDatasets.map((ds) => (
                <motion.tr 
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={ds.id} 
                    className="group"
                >
                  <td className="px-8 py-8 bg-slate-50/50 group-hover:bg-white border border-transparent group-hover:border-slate-100 border-r-0 rounded-l-[28px] transition-all">
                    <Link to={`/dataset/${ds.id}`} className="font-display font-black text-dc-blue text-xl italic tracking-tight hover:text-dc-gold transition-colors inline-block mb-1">
                        {ds.name}
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{ds.area} • {ds.instancesCount} pts</div>
                        <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter border ${ds.visibility === 'private' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-dc-blue/10 text-dc-blue border-dc-blue/10'}`}>
                            {ds.visibility || 'public'}
                        </span>
                    </div>
                  </td>
                  <td className="px-8 py-8 bg-slate-50/50 group-hover:bg-white border border-transparent group-hover:border-slate-100 border-x-0 transition-all">
                    <div className="flex items-center gap-3 text-slate-600 font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                        <div className="w-8 h-8 rounded-full bg-dc-blue/5 flex items-center justify-center text-dc-blue">
                          <User size={14} />
                        </div>
                        {ds.author}
                    </div>
                  </td>
                  <td className="px-8 py-8 bg-slate-50/50 group-hover:bg-white border border-transparent group-hover:border-slate-100 border-x-0 text-center transition-all">
                    <StatusBadge status={ds.status} />
                  </td>
                  <td className="px-8 py-8 bg-slate-50/50 group-hover:bg-white border border-transparent group-hover:border-slate-100 border-l-0 rounded-r-[28px] text-right whitespace-nowrap transition-all">
                    <div className="flex items-center justify-end gap-3 px-2">
                        {ds.status === 'pending' && (
                            <>
                                <button 
                                    onClick={() => handleReview(ds.id, 'approved')}
                                    className="w-12 h-12 flex items-center justify-center bg-white text-green-500 hover:bg-green-500 hover:text-white rounded-[18px] transition-all border border-slate-100 active:scale-90 shadow-sm"
                                    title="Protocol / Approve"
                                >
                                    <Check size={20} />
                                </button>
                                <button 
                                    onClick={() => handleReview(ds.id, 'rejected')}
                                    className="w-12 h-12 flex items-center justify-center bg-white text-red-400 hover:bg-red-400 hover:text-white rounded-[18px] transition-all border border-slate-100 active:scale-90 shadow-sm"
                                    title="Protocol / Reject"
                                >
                                    <X size={20} />
                                </button>
                            </>
                        )}
                        {ds.status !== 'pending' && (
                            <button 
                                onClick={() => handleReview(ds.id, 'pending')}
                                className="w-12 h-12 flex items-center justify-center bg-white text-slate-300 hover:text-amber-500 rounded-[18px] transition-all border border-slate-100 active:scale-90 shadow-sm"
                                title="Revert Logic"
                            >
                                <BarChart3 size={20} />
                            </button>
                        )}
                        <div className="w-px h-10 bg-slate-100 mx-2" />
                        <button 
                            onClick={() => handleVisibility(ds.id, ds.visibility === 'public' ? 'private' : 'public')}
                            className={cn(
                              "w-12 h-12 flex items-center justify-center rounded-[18px] transition-all border active:scale-90 shadow-sm",
                              ds.visibility === 'private' ? "bg-amber-100 border-amber-200 text-amber-700" : "bg-white border-slate-100 text-slate-300 hover:text-dc-blue"
                            )}
                            title={ds.visibility === 'private' ? "Enable Public View" : "Restrict to Private"}
                        >
                            {ds.visibility === 'private' ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                        <button 
                            onClick={() => handleDelete(ds.id)}
                            className="w-12 h-12 flex items-center justify-center bg-white text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-[18px] transition-all border border-slate-100 active:scale-90 shadow-sm"
                            title="Permanent De-allocation"
                        >
                            <Trash2 size={20} />
                        </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              </AnimatePresence>
              {filteredDatasets.length === 0 && (
                <tr>
                    <td colSpan={4} className="px-8 py-40 text-center opacity-30 grayscale">
                        <div className="flex flex-col items-center gap-6">
                            <Database size={64} className="text-dc-blue stroke-1" />
                            <div className="text-dc-blue font-black uppercase tracking-[0.4em] text-[10px] italic">No technical modules detected in vector space</div>
                        </div>
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, highlight = false }: any) {
    const colors: any = {
        blue: 'bg-dc-blue text-white shadow-dc-blue/20 shadow-2xl',
        amber: 'bg-amber-50 text-amber-600 border-amber-100',
        green: 'bg-green-50 text-green-600 border-green-100',
        purple: 'bg-dc-gold text-dc-blue shadow-dc-gold/20 shadow-2xl',
    };

    return (
        <div className={cn(
          "bg-white border-2 rounded-[32px] p-8 flex flex-col justify-between min-h-[160px] transition-all group hover:-translate-y-2",
          highlight ? "border-amber-400 bg-amber-50/50 shadow-xl shadow-amber-500/10" : "border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200"
        )}>
            <div className="flex items-center justify-between mb-4">
                <div className={cn(
                  "w-12 h-12 rounded-[14px] flex items-center justify-center border-2 transition-transform duration-500 group-hover:rotate-12",
                  color === 'blue' ? 'bg-dc-blue text-white border-dc-blue' : (color === 'purple' ? 'bg-dc-gold text-dc-blue border-dc-gold' : colors[color] || 'bg-slate-50 border-slate-100')
                )}>
                    {React.cloneElement(icon, { size: 24, strokeWidth: 2.5 })}
                </div>
                {highlight && <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest italic animate-pulse">Action Required</div>}
            </div>
            <div>
              <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-1 leading-none">{label}</div>
              <div className="text-4xl font-display font-black text-dc-blue tracking-tighter leading-none italic">{value}</div>
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const styles: any = {
        pending: 'bg-amber-50 text-amber-600 border-amber-200',
        approved: 'bg-green-50 text-green-600 border-green-200',
        rejected: 'bg-red-50 text-red-600 border-red-200',
    };

    return (
        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${styles[status] || styles.pending}`}>
            {status}
        </span>
    );
}
