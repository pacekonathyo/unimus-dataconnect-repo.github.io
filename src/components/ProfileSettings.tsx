import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, User, Building, Globe, FileText, Save, CheckCircle2, AlertCircle, Camera } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { cn } from '../lib/utils';

export function ProfileSettings() {
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    bio: '',
    affiliation: '',
    website: '',
    avatar_url: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await apiFetch('/api/profile');
        if (!res.ok) throw new Error("Failed to fetch profile");
        const data = await res.json();
        setProfile({
          username: data.username || '',
          email: data.email || '',
          bio: data.bio || '',
          affiliation: data.affiliation || '',
          website: data.website || '',
          avatar_url: data.avatar_url || ''
        });
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const res = await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          bio: profile.bio,
          affiliation: profile.affiliation,
          website: profile.website,
          avatar_url: profile.avatar_url
        })
      });

      if (!res.ok) throw new Error("Failed to update profile");
      setMessage("Profile updated successfully!");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-20 text-center font-bold text-dc-blue uppercase tracking-widest animate-pulse">Loading Profile...</div>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-32">
      <div className="flex items-center gap-6 mb-12 px-4">
        <Link to="/dashboard" className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-dc-blue hover:bg-slate-50 transition-all shadow-sm active:scale-95">
          <ArrowLeft size={22} />
        </Link>
        <div>
          <h1 className="text-4xl font-display font-black text-dc-blue italic tracking-tighter leading-none">Security / Profile</h1>
          <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] mt-2">Institutional Identity Management</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[40px] overflow-hidden shadow-sm">
        <form onSubmit={handleSave} className="p-10 md:p-14 space-y-12">
          
          <div className="flex flex-col md:flex-row gap-12 items-center md:items-start text-center md:text-left">
            <div className="relative group">
                <div className="w-32 h-32 rounded-[32px] bg-dc-blue text-white flex items-center justify-center overflow-hidden border-4 border-white shadow-2xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-dc-blue to-dc-light-blue opacity-50 transition-opacity group-hover:opacity-80" />
                    {profile.avatar_url ? (
                        <img 
                          src={profile.avatar_url} 
                          alt="Profile" 
                          className="w-full h-full object-cover relative z-10" 
                          referrerPolicy="no-referrer"
                        />
                    ) : (
                        <User size={48} className="relative z-10" />
                    )}
                </div>
            </div>

            <div className="flex-1 w-full space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-1">Institutional Handler</label>
                        <div className="px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-400 font-black text-xs uppercase tracking-widest">
                            {profile.username}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-1">Network Endpoint</label>
                        <div className="px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-400 font-black text-xs lowercase">
                            {profile.email}
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Avatar Vector (URL)</label>
                    <div className="relative group">
                        <Camera className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-dc-blue transition-colors" size={20} />
                        <input 
                            type="url"
                            value={profile.avatar_url}
                            onChange={(e) => setProfile({...profile, avatar_url: e.target.value})}
                            placeholder="https://images.unsplash.com/your-id"
                            className="w-full pl-16 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-dc-blue/5 focus:border-dc-blue focus:bg-white outline-none transition-all font-black text-sm placeholder:text-slate-200"
                        />
                    </div>
                </div>
            </div>
          </div>

          <div className="h-px bg-slate-100" />

          <div className="space-y-10">
            <div className="space-y-3">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                <Building size={16} className="text-dc-blue" /> Research Institution / Affiliation
              </label>
              <input 
                type="text"
                value={profile.affiliation}
                onChange={(e) => setProfile({...profile, affiliation: e.target.value})}
                placeholder="e.g. Imperial College London / Department of Physics"
                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-sm focus:border-dc-blue outline-none transition-all"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                <Globe size={16} className="text-dc-blue" /> Technical Laboratory / Portfolio
              </label>
              <input 
                type="url"
                value={profile.website}
                onChange={(e) => setProfile({...profile, website: e.target.value})}
                placeholder="https://scholar.archive.org/your-name"
                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-sm focus:border-dc-blue outline-none transition-all"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                <FileText size={16} className="text-dc-blue" /> Curator Narrative / Bio
              </label>
              <textarea 
                rows={4}
                value={profile.bio}
                onChange={(e) => setProfile({...profile, bio: e.target.value})}
                placeholder="Describe your structural research focuses..."
                className="w-full px-8 py-6 bg-slate-50 border-2 border-slate-100 rounded-[32px] font-serif italic text-lg focus:border-dc-blue outline-none transition-all resize-none"
              />
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center gap-8">
            <button 
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-12 py-5 bg-dc-blue text-white font-black rounded-2xl uppercase text-[11px] tracking-[0.3em] flex items-center justify-center gap-4 hover:bg-dc-gold hover:text-dc-blue active:scale-95 transition-all shadow-xl shadow-dc-blue/10 disabled:opacity-50 italic"
            >
              <Save size={20} /> {saving ? 'Synchronizing...' : 'Update Matrix Profile'}
            </button>

            <AnimatePresence>
              {message && (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 text-green-500 font-black text-[10px] uppercase tracking-widest italic"
                >
                  <CheckCircle2 size={18} /> {message}
                </motion.div>
              )}

              {error && (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 text-red-500 font-black text-[10px] uppercase tracking-widest italic"
                >
                  <AlertCircle size={18} /> {error}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>

      <div className="mt-12 text-center p-10 bg-slate-100/50 rounded-[40px] border-2 border-dashed border-slate-200 group">
        <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-6 italic opacity-50">Public Interface Preview</p>
        <Link to={`/contributor/${profile.username}`} className="inline-block px-10 py-4 bg-white border-2 border-dc-blue text-dc-blue font-black rounded-2xl hover:bg-dc-blue hover:text-white transition-all text-[11px] uppercase tracking-[0.3em] active:scale-95 shadow-sm">
            Access Public Node
        </Link>
      </div>
    </div>
  );
}
