import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Globe, Building, Database, ArrowLeft, Mail, ExternalLink, User, Calendar } from 'lucide-react';
import { DatasetCard } from './DatasetCard';

export function PublicProfile() {
  const { id } = useParams();
  const [data, setData] = useState<{ contributor: any; datasets: any[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPublicProfile = async () => {
      try {
        const res = await fetch(`/api/contributors/${id}`);
        if (!res.ok) throw new Error("Contributor not found");
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPublicProfile();
  }, [id]);

  if (loading) return <div className="p-20 text-center font-bold text-dc-blue uppercase tracking-widest animate-pulse">Loading Contributor...</div>;
  if (error) return <div className="p-20 text-center text-red-500 font-bold">{error}</div>;
  if (!data) return null;

  const { contributor, datasets } = data;

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      <Link to="/" className="inline-flex items-center gap-3 text-slate-400 font-black uppercase text-[10px] tracking-[0.3em] hover:text-dc-blue transition-all mb-16 group active:scale-95">
        <ArrowLeft size={16} className="group-hover:-translate-x-2 transition-transform" /> Global Repository
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Design 2: Modern Public Identity Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-32">
            <div className="bg-white border-2 border-slate-100 rounded-[48px] p-10 md:p-12 shadow-2xl shadow-slate-200/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-dc-blue/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110 duration-700" />
                
                <div className="w-40 h-40 rounded-[36px] bg-dc-blue text-white flex items-center justify-center overflow-hidden border-4 border-white shadow-2xl mb-10 relative mx-auto lg:mx-0">
                    <div className="absolute inset-0 bg-gradient-to-tr from-dc-blue to-dc-light-blue opacity-50" />
                    {contributor.avatar_url ? (
                        <img 
                          src={contributor.avatar_url} 
                          alt={contributor.username} 
                          className="w-full h-full object-cover relative z-10" 
                          referrerPolicy="no-referrer"
                        />
                    ) : (
                        <User size={64} className="relative z-10" />
                    )}
                </div>

                <h1 className="text-4xl font-display font-black text-dc-blue italic tracking-tighter leading-none mb-3 text-center lg:text-left">
                  {contributor.username}
                </h1>
                <p className="text-dc-gold font-black text-[10px] uppercase tracking-[0.4em] mb-10 text-center lg:text-left">Node / Contributor</p>

                <div className="space-y-6 mb-10">
                    {contributor.affiliation && (
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-dc-blue shrink-0">
                                <Building size={18} />
                            </div>
                            <span className="text-sm text-slate-800 font-black uppercase tracking-tight leading-snug">{contributor.affiliation}</span>
                        </div>
                    )}
                    {contributor.website && (
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-dc-blue shrink-0">
                                <Globe size={18} />
                            </div>
                            <a href={contributor.website} target="_blank" rel="noopener noreferrer" className="text-sm text-dc-blue font-black hover:text-dc-gold transition-colors break-all flex items-center gap-2">
                                {new URL(contributor.website).hostname} <ExternalLink size={14} />
                            </a>
                        </div>
                    )}
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                            <Calendar size={18} />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-3">Initialized {new Date(contributor.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
                    </div>
                </div>

                {contributor.bio && (
                    <div className="pt-10 border-t-2 border-slate-50">
                        <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-4">Transmission / Bio</h3>
                        <p className="text-lg text-slate-600 font-serif italic leading-relaxed">
                            "{contributor.bio}"
                        </p>
                    </div>
                )}
            </div>
          </div>
        </div>

        {/* Main Content: Datasets Grouped by Matrix Layout */}
        <div className="lg:col-span-8">
            <div className="mb-14 px-4 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <h2 className="text-5xl font-display font-black text-dc-blue italic tracking-tighter flex items-center gap-6 leading-none mb-3">
                      Core / Repositories
                      <span className="text-xl font-sans not-italic font-black px-4 py-2 bg-dc-blue/5 text-dc-blue rounded-2xl border border-dc-blue/10">
                        {datasets.length}
                      </span>
                  </h2>
                  <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.4em]">Structured Data Assets from this Investigator</p>
                </div>
            </div>

            {datasets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
                    {datasets.map((ds, idx) => (
                        <DatasetCard key={ds.id} dataset={ds} index={idx} />
                    ))}
                </div>
            ) : (
                <div className="py-40 text-center bg-slate-100/50 rounded-[64px] border-4 border-dashed border-slate-200 grayscale opacity-40">
                    <Database size={80} className="text-dc-blue mx-auto mb-8 stroke-1" />
                    <p className="text-dc-blue font-black uppercase tracking-[0.5em] text-[10px] italic italic">Zero Data Matrices Detected</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
