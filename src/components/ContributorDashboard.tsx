import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle2, XCircle, LayoutDashboard, Database, Plus, Settings, User, LogOut, Heart } from 'lucide-react';
import { apiFetch, removeAuthToken } from '../lib/api';
import { cn } from '../lib/utils';

export function ContributorDashboard() {
  const [myDatasets, setMyDatasets] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'submissions' | 'favorites'>('submissions');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dsRes, favRes, profRes] = await Promise.all([
          apiFetch('/api/contributor/my-datasets'),
          apiFetch('/api/favorites'),
          apiFetch('/api/profile')
        ]);

        if (!dsRes.ok) throw new Error("Failed to fetch your datasets");
        if (!favRes.ok) throw new Error("Failed to fetch favorites");
        if (!profRes.ok) throw new Error("Failed to fetch profile");

        const dsData = await dsRes.json();
        const favData = await favRes.json();
        const profData = await profRes.json();

        setMyDatasets(dsData);
        setFavorites(favData);
        setProfile(profData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-bold uppercase tracking-wider border border-green-100">
            <CheckCircle2 size={12} /> Approved
          </span>
        );
      case 'pending':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold uppercase tracking-wider border border-amber-100">
            <Clock size={12} /> Pending
          </span>
        );
      case 'rejected':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold uppercase tracking-wider border border-red-100">
            <XCircle size={12} /> Rejected
          </span>
        );
      default:
        return status;
    }
  };

  if (loading) return <div className="p-20 text-center font-bold text-dc-blue">Loading Dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      {/* Design 2: Modern Dashboard Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 mb-16 px-4">
        <header className="flex items-center gap-8">
          <div className="w-20 h-20 rounded-[28px] bg-dc-blue text-white flex items-center justify-center border-4 border-white shadow-2xl relative shrink-0 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-dc-blue to-dc-light-blue opacity-50 transition-opacity group-hover:opacity-80" />
            {profile?.avatar_url ? (
              <img 
                src={profile.avatar_url} 
                alt="Profile" 
                className="w-full h-full object-cover relative z-10" 
                referrerPolicy="no-referrer"
              />
            ) : (
                <User size={32} className="relative z-10" />
            )}
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-black text-dc-blue italic tracking-tighter leading-none mb-3">
              Research / {profile?.username || 'Curator'}
            </h1>
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em]">Institutional Dashboard & Control</p>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-4">
            <Link to="/settings" className="w-14 h-14 bg-white border border-slate-100 text-slate-400 rounded-2xl flex items-center justify-center hover:bg-slate-50 hover:text-dc-blue transition-all shadow-sm active:scale-95" title="Security & Profile">
                <Settings size={22} />
            </Link>
            <button 
                onClick={() => {
                    removeAuthToken();
                    window.location.href = '/';
                }}
                className="w-14 h-14 bg-white border border-red-50 text-red-400 rounded-2xl flex items-center justify-center hover:bg-red-50 transition-all shadow-sm active:scale-95" 
                title="Log Out"
            >
                <LogOut size={22} />
            </button>
            <Link to="/contribute" className="flex items-center gap-3 px-8 py-4 bg-dc-blue text-white font-black rounded-2xl hover:bg-dc-gold hover:text-dc-blue transition-all shadow-xl shadow-dc-blue/10 active:scale-95 uppercase text-xs tracking-widest">
                <Plus size={20} /> New Submission
            </Link>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-6 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-2xl font-bold text-sm italic">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-[40px] overflow-hidden shadow-sm min-h-[500px]">
        <div className="flex bg-slate-50 border-b border-slate-100">
          {[
            { id: 'submissions', label: 'My Submissions', count: myDatasets.length, icon: <Database size={18} /> },
            { id: 'favorites', label: 'Archived Notes', count: favorites.length, icon: <Heart size={18} /> }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex-1 px-8 py-8 font-black text-[10px] uppercase tracking-[0.25em] flex items-center justify-center gap-3 border-b-2 transition-all italic",
                activeTab === tab.id 
                  ? "border-dc-blue text-dc-blue bg-white shadow-[0_-4px_0_inset_#002d72]" 
                  : "border-transparent text-slate-400 hover:text-slate-600"
              )}
            >
              {tab.icon} {tab.label} <span className="opacity-40">({tab.count})</span>
            </button>
          ))}
        </div>

        <div className="overflow-x-auto p-4 md:p-8">
          {activeTab === 'submissions' ? (
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-slate-300 uppercase text-[9px] font-black tracking-[0.3em]">
                  <th className="px-8 py-4">Identification</th>
                  <th className="px-8 py-4">Timeline</th>
                  <th className="px-8 py-4 text-center">Status</th>
                  <th className="px-8 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-0">
                {myDatasets.map((ds) => (
                  <tr key={ds.id} className="group transition-all">
                    <td className="px-8 py-6 bg-slate-50/50 rounded-l-[24px] group-hover:bg-white border border-transparent group-hover:border-slate-100 border-r-0">
                      <div className="font-display font-black text-dc-blue text-lg italic tracking-tight mb-1">{ds.title || ds.name}</div>
                      <div className="flex items-center gap-3">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{ds.category || ds.task}</div>
                          <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-tighter border ${ds.visibility === 'private' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-dc-blue/10 text-dc-blue border-dc-blue/10'}`}>
                              {ds.visibility || 'public'}
                          </span>
                      </div>
                    </td>
                    <td className="px-8 py-6 bg-slate-50/50 group-hover:bg-white border border-transparent group-hover:border-slate-100 border-x-0 whitespace-nowrap text-xs font-black text-slate-400 font-mono">
                      {new Date(ds.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-6 bg-slate-50/50 group-hover:bg-white border border-transparent group-hover:border-slate-100 border-x-0 whitespace-nowrap">
                      <div className="flex justify-center">
                        {getStatusBadge(ds.status)}
                      </div>
                    </td>
                    <td className="px-8 py-6 bg-slate-50/50 rounded-r-[24px] group-hover:bg-white border border-transparent group-hover:border-slate-100 border-l-0 text-right">
                      <Link 
                        to={ds.status === 'approved' ? `/dataset/${ds.id}` : '#'} 
                        className={cn(
                          "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all inline-block border-2",
                          ds.status === 'approved' 
                            ? "border-dc-blue text-dc-blue hover:bg-dc-blue hover:text-white" 
                            : "border-slate-100 text-slate-300 cursor-not-allowed"
                        )}
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
                {myDatasets.length === 0 && (
                  <tr>
                      <td colSpan={4} className="px-8 py-32 text-center opacity-30 grayscale">
                          <Database size={64} className="mx-auto mb-6 text-dc-blue" strokeWidth={1} />
                          <div className="text-dc-blue font-black uppercase tracking-[0.4em] italic mb-6">No research entries found</div>
                          <Link to="/contribute" className="text-dc-blue font-black hover:text-dc-gold underline decoration-2 underline-offset-8">INITIATE SUBMISSION</Link>
                      </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-slate-300 uppercase text-[9px] font-black tracking-[0.3em]">
                  <th className="px-8 py-4">Identification</th>
                  <th className="px-8 py-4">Classification</th>
                  <th className="px-8 py-4">Release</th>
                  <th className="px-8 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="">
                {favorites.map((ds) => (
                  <tr key={ds.id} className="group transition-all">
                    <td className="px-8 py-6 bg-slate-50/50 rounded-l-[24px] group-hover:bg-white border border-transparent group-hover:border-slate-100 border-r-0">
                      <div className="font-display font-black text-dc-blue text-lg italic tracking-tight mb-1">{ds.name}</div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{ds.task}</div>
                    </td>
                    <td className="px-8 py-6 bg-slate-50/50 group-hover:bg-white border border-transparent group-hover:border-slate-100 border-x-0 whitespace-nowrap text-[10px] font-black text-dc-golden uppercase tracking-widest">
                       <span className="px-3 py-1 bg-dc-gold/10 text-amber-900 rounded-full border border-dc-gold/10">
                        {ds.area}
                       </span>
                    </td>
                    <td className="px-8 py-6 bg-slate-50/50 group-hover:bg-white border border-transparent group-hover:border-slate-100 border-x-0 whitespace-nowrap text-sm font-black text-slate-400 font-mono">
                      {ds.year}
                    </td>
                    <td className="px-8 py-6 bg-slate-50/50 rounded-r-[24px] group-hover:bg-white border border-transparent group-hover:border-slate-100 border-l-0 text-right">
                      <Link to={`/dataset/${ds.id}`} className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all inline-block border-2 border-dc-blue text-dc-blue hover:bg-dc-blue hover:text-white">
                        Access Matrix
                      </Link>
                    </td>
                  </tr>
                ))}
                {favorites.length === 0 && (
                  <tr>
                      <td colSpan={4} className="px-8 py-32 text-center opacity-30 grayscale">
                          <Heart size={64} className="mx-auto mb-6 text-dc-blue" strokeWidth={1} />
                          <div className="text-dc-blue font-black uppercase tracking-[0.4em] italic">Archive storage is empty</div>
                      </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
