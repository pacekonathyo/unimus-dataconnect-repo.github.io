import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, Download, ExternalLink, Calendar, User, Quote, FileText, 
  BarChart as BarChartIcon, Info, Shield, Database, Heart, MessageSquare, 
  Sparkles, Share2, ChevronDown, ChevronUp, Copy, Check
} from 'lucide-react';
import { Dataset } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie
} from 'recharts';

export function DatasetDetail() {
  const { id } = useParams();
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [generatingInsight, setGeneratingInsight] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'data' | 'viz'>('info');

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const token = localStorage.getItem('token');

  useEffect(() => {
    window.scrollTo(0, 0);
    loadDataset();
    loadComments();
    if (token) checkFavoriteStatus();
  }, [id]);

  const loadDataset = () => {
    fetch(`/api/datasets/${id}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
           setDataset({
             ...data,
             attributes: data.attributes ? JSON.parse(data.attributes) : [],
             sampleData: data.sampleData ? JSON.parse(data.sampleData) : []
           });
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch dataset", err);
        setLoading(false);
      });
  };

  const loadComments = () => {
    fetch(`/api/datasets/${id}/comments`)
      .then(res => res.json())
      .then(data => setComments(Array.isArray(data) ? data : []));
  };

  const checkFavoriteStatus = () => {
    fetch(`/api/datasets/${id}/favorite`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setIsFavorited(data.favorited));
  };

  const handleToggleFavorite = async () => {
    if (!token) {
      alert('Please login to favorite datasets');
      return;
    }
    try {
      const res = await fetch(`/api/datasets/${id}/favorite`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setIsFavorited(data.favorited);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newComment.trim()) return;
    
    setSubmittingComment(true);
    try {
      await fetch(`/api/datasets/${id}/comments`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ content: newComment })
      });
      setNewComment('');
      loadComments();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const generateAiInsight = async () => {
    setGeneratingInsight(true);
    try {
      const res = await fetch(`/api/datasets/${id}/ai-insights`, {
        method: 'POST'
      });
      const data = await res.json();
      setAiInsight(data.insights);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingInsight(false);
    }
  };

  const getBibTeX = () => {
    if (!dataset) return '';
    const date = new Date();
    return `@dataset{dataconnect_${dataset.id},
  author = {${dataset.donatedBy}},
  title = {${dataset.name}},
  year = {${dataset.year}},
  url = {${window.location.href}},
  doi = {${dataset.doi || 'N/A'}},
  publisher = {DataConnect ML Repository}
}`;
  };

  const copyBibTeX = () => {
    navigator.clipboard.writeText(getBibTeX());
    alert('BibTeX Citation copied to clipboard.');
  };

  const attrStats = useMemo(() => {
    if (!dataset) return [];
    const counts = dataset.attributes.reduce((acc: any, attr) => {
      acc[attr.type] = (acc[attr.type] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [dataset]);

  const downloadCSV = () => {
    if (!dataset || !dataset.sampleData) return;
    
    const headers = dataset.attributes.map(a => a.name).join(',');
    const rows = dataset.sampleData.map(row => row.join(',')).join('\n');
    const csvContent = `data:text/csv;charset=utf-8,${headers}\n${rows}`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${dataset.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = () => {
    if (!dataset) return;
    
    // Create a data blob from sample data and attributes
    const dataToSave = {
      name: dataset.name,
      description: dataset.description,
      attributes: dataset.attributes,
      data: dataset.sampleData
    };
    
    const blob = new Blob([JSON.stringify(dataToSave, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${dataset.name.toLowerCase().replace(/\s+/g, '_')}_data.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyCitation = () => {
    if (!dataset) return;
    navigator.clipboard.writeText(dataset.citation || '');
    alert('Citation copied to clipboard!');
  };

  if (loading) {
     return <div className="p-20 text-center font-bold text-dc-blue">Loading Dataset...</div>;
  }

  if (!dataset) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-serif font-bold text-slate-800">Dataset Not Found</h2>
        <Link to="/" className="text-elsevier-blue hover:underline flex items-center gap-2">
          <ArrowLeft size={18} /> Back to Archive
        </Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-slate-50 min-h-screen"
    >
      {/* Design 2: Immersive Modern Header */}
      <div className="bg-dc-blue relative overflow-hidden pt-40 pb-20">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffd200_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-dc-light-blue rounded-full blur-[160px] opacity-20" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 text-dc-gold hover:text-white font-black mb-12 transition-all text-[11px] uppercase tracking-[0.2em] group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Archive
          </Link>

          <div className="flex flex-col lg:flex-row gap-12 items-start">
            <div className="w-48 h-48 md:w-64 md:h-64 rounded-[40px] bg-white/5 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/10 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-tr from-dc-blue/40 to-transparent z-10" />
              {dataset.imageUrl ? (
                <img 
                  src={dataset.imageUrl} 
                  alt={dataset.name} 
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Database className="text-white/20" size={64} />
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-8">
                <span className="px-4 py-1.5 bg-dc-gold text-dc-blue rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-dc-gold/20">
                  {dataset.area}
                </span>
                <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-white/10">
                  {dataset.task}
                </span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-display font-black text-white mb-8 leading-[0.9] tracking-tighter italic">
                {dataset.name}
              </h1>
              
              <div className="flex flex-wrap items-center gap-6">
                <button 
                  onClick={handleToggleFavorite}
                  className={cn(
                    "flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all",
                    isFavorited 
                      ? "bg-dc-gold text-dc-blue shadow-xl shadow-dc-gold/20" 
                      : "bg-white/10 text-white hover:bg-white/20 border border-white/10"
                  )}
                >
                  <Heart size={18} fill={isFavorited ? "currentColor" : "none"} />
                  {isFavorited ? "Bookmarked" : "Bookmark"}
                </button>
                <button className="flex items-center gap-3 px-6 py-3 bg-white/10 text-white hover:bg-white/20 border border-white/10 rounded-2xl font-black text-xs uppercase tracking-widest transition-all">
                  <Share2 size={18} /> Share
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Sidebar Stats */}
          <div className="lg:col-span-1 space-y-10">
            <div className="bg-white rounded-[48px] border-2 border-slate-100 p-10 shadow-sm relative overflow-hidden group">
               <div className="absolute -bottom-10 -right-10 opacity-[0.02] text-dc-blue group-hover:scale-110 transition-transform duration-1000">
                 <Database size={160} />
               </div>
               <div className="space-y-10 relative z-10">
                 <div className="group/stat">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 group-hover/stat:text-dc-gold transition-colors">01 / Instances</div>
                    <div className="text-4xl font-display font-black text-dc-blue tracking-tighter leading-none">
                      {dataset.instancesCount.toLocaleString()}
                    </div>
                 </div>
                 <div className="group/stat">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 group-hover/stat:text-dc-gold transition-colors">02 / Attributes</div>
                    <div className="text-4xl font-display font-black text-dc-blue tracking-tighter leading-none">
                      {dataset.featuresCount}
                    </div>
                 </div>
                 <div className="group/stat">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 group-hover/stat:text-dc-gold transition-colors">03 / Generation</div>
                    <div className="text-4xl font-display font-black text-dc-blue tracking-tighter leading-none">
                      {dataset.year}
                    </div>
                 </div>
                 <div className="pt-10 border-t-2 border-slate-50">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Index / DOI</div>
                    <div className="text-[10px] font-mono font-bold text-slate-600 break-all bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                      {dataset.doi}
                    </div>
                 </div>
               </div>
            </div>

            <div className="bg-dc-blue rounded-[48px] p-10 text-white shadow-2xl shadow-dc-blue/20 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 opacity-10 text-dc-gold group-hover:rotate-12 transition-transform duration-700">
                 <Download size={80} />
               </div>
               <div className="flex flex-col gap-3 mb-10 relative z-10">
                 <span className="text-xs font-bold text-dc-gold uppercase tracking-widest">Origin / Donor</span>
                 <Link to={`/contributor/${dataset.author_id}`} className="text-2xl font-display font-black hover:text-dc-gold transition-colors leading-[1.1] pb-1">
                   {dataset.donatedBy}
                 </Link>
               </div>
               <button 
                onClick={handleDownload}
                className="w-full py-5 bg-white text-dc-blue rounded-[24px] font-black uppercase text-[11px] tracking-[0.3em] hover:bg-dc-gold transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 relative z-10 italic"
               >
                <Download size={18} /> Ingest Data
               </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-[48px] border-2 border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden min-h-[700px]">
              <div className="flex border-b-2 border-slate-50 bg-slate-50/30">
                {[
                  { id: 'info', label: 'Research / Protocol', icon: <Info size={16} /> },
                  { id: 'data', label: 'Logic / Dictionary', icon: <Database size={16} /> },
                  { id: 'viz', label: 'Matrix / Explorer', icon: <BarChartIcon size={16} /> }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "flex-1 px-8 py-8 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-3 border-b-4 transition-all",
                      activeTab === tab.id 
                        ? "border-dc-blue text-dc-blue bg-white shadow-sm" 
                        : "border-transparent text-slate-400 hover:text-dc-blue/60"
                    )}
                  >
                    {tab.icon} {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-10 md:p-16">
                <AnimatePresence mode="wait">
                  {activeTab === 'info' && (
                    <motion.div
                      key="info"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-16"
                    >
                      <section>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-dc-gold mb-10">01 / Abstract & Scope</h3>
                        <div className="prose prose-slate max-w-none prose-p:text-xl prose-p:leading-relaxed prose-p:font-serif prose-p:italic prose-p:text-slate-600 prose-headings:font-display prose-headings:font-black prose-headings:tracking-tighter">
                          <ReactMarkdown>{dataset.description}</ReactMarkdown>
                        </div>
                      </section>

                      <div className="grid md:grid-cols-2 gap-8">
                        <section className="bg-dc-blue/5 p-12 rounded-[40px] border-2 border-slate-100/50 relative overflow-hidden group">
                           <div className="absolute -top-10 -right-10 w-48 h-48 bg-dc-blue/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
                           <div className="flex items-center justify-between mb-10">
                            <h4 className="text-dc-blue font-black uppercase text-[11px] tracking-[0.3em] flex items-center gap-4 italic z-10">
                               <Sparkles size={20} className="text-dc-gold shrink-0" /> Neural Insight
                            </h4>
                            {!aiInsight && !generatingInsight && (
                              <button 
                                onClick={generateAiInsight}
                                className="text-[10px] bg-dc-blue text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest hover:bg-dc-gold hover:text-dc-blue transition-all shadow-xl shadow-dc-blue/20 active:scale-95 italic z-10"
                              >
                                Process
                              </button>
                            )}
                          </div>
                          
                          {generatingInsight ? (
                            <div className="flex items-center gap-4 text-indigo-400 text-sm font-bold uppercase tracking-widest animate-pulse">
                              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Sparkles size={18} /></motion.div>
                              Processing...
                            </div>
                          ) : aiInsight ? (
                            <div className="text-[15px] text-indigo-900/80 leading-relaxed font-serif italic text-balance">
                               {aiInsight}
                            </div>
                          ) : (
                            <p className="text-sm text-indigo-400/60 italic font-medium">Use AI to generate structural insights for this collection.</p>
                          )}
                        </section>

                        <section className="bg-dc-gold/5 p-8 rounded-[32px] border border-dc-gold/10">
                          <h3 className="text-[11px] font-black text-amber-800/60 uppercase tracking-widest mb-6 flex items-center gap-3">
                            <Shield size={18} className="text-dc-gold" /> Ethics Monitor
                          </h3>
                          {dataset.ethicalClearance ? (
                            <div className="space-y-4">
                              <div className="inline-block px-3 py-1 bg-dc-gold/20 text-amber-900 rounded-full text-[9px] font-black uppercase tracking-widest border border-dc-gold/20">
                                {dataset.ethicalClearance}
                              </div>
                              <p className="text-[14px] text-slate-500 leading-relaxed italic font-serif">
                                "{dataset.ethicalStatement || 'Standard research ethics protocols were followed during data acquisition.'}"
                              </p>
                            </div>
                          ) : (
                            <p className="text-sm text-slate-400/60 italic font-medium">Standard academic clearance applied.</p>
                          )}
                        </section>
                      </div>

                        <section className="bg-slate-900 rounded-[40px] p-12 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-12 opacity-5 text-dc-gold group-hover:scale-125 transition-transform duration-1000">
                           <Quote size={180} />
                        </div>
                        <h3 className="text-xs font-bold text-white/60 uppercase tracking-widest mb-10">02 / Citation Protocol</h3>
                        <div className="space-y-8">
                            <div className="text-xl md:text-2xl font-serif italic text-white/95 leading-tight mb-4 text-balance border-l-4 border-dc-gold pl-10">
                            {dataset.citation}
                            </div>
                            <div className="flex flex-wrap gap-4 pl-10">
                                <button 
                                onClick={() => {
                                    navigator.clipboard.writeText(dataset.citation || '');
                                    alert('Standard citation copied.');
                                }}
                                className="px-8 py-4 bg-white/10 text-white text-[10px] font-black rounded-2xl hover:bg-dc-gold hover:text-dc-blue transition-all uppercase tracking-[0.3em] flex items-center gap-3 border border-white/5 active:scale-95"
                                >
                                <Copy size={16} /> Copy Standard
                                </button>
                                <button 
                                onClick={copyBibTeX}
                                className="px-8 py-4 bg-dc-blue text-dc-gold text-[10px] font-black rounded-2xl hover:bg-white hover:text-dc-blue transition-all uppercase tracking-[0.3em] flex items-center gap-3 border border-dc-gold/20 active:scale-95"
                                >
                                <FileText size={16} /> Copy BibTeX
                                </button>
                            </div>
                        </div>
                      </section>
                    </motion.div>
                  )}

                  {activeTab === 'data' && (
                    <motion.div
                      key="data"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-16"
                    >
                      <section>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-dc-gold mb-10">01 / Vector Dictionary</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {dataset.attributes.map((attr, i) => (
                            <div key={i} className="p-8 bg-slate-50/50 border-2 border-slate-100 rounded-[32px] group hover:bg-white hover:shadow-2xl hover:shadow-slate-200/50 transition-all">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="text-sm font-bold text-dc-blue uppercase tracking-widest">{attr.name}</div>
                                    <span className="px-3 py-1 bg-dc-blue/5 text-[9px] font-bold text-dc-blue uppercase rounded-lg border border-dc-blue/10">{attr.type}</span>
                                </div>
                                <p className="text-[15px] text-slate-600 font-serif italic leading-relaxed">{attr.description}</p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {dataset.sampleData && dataset.sampleData.length > 0 && (
                        <section className="pt-20 border-t-2 border-slate-50">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-dc-gold mb-10">02 / Live Matrix Preview (Top 10 Rows)</h3>
                            <div className="bg-slate-900 rounded-[48px] overflow-hidden border-[12px] border-slate-800 shadow-2xl relative group">
                                <div className="absolute inset-0 bg-gradient-to-br from-dc-blue/10 to-transparent pointer-events-none" />
                                <div className="overflow-x-auto relative z-10">
                                    <table className="w-full text-left border-collapse font-mono">
                                        <thead>
                                            <tr className="bg-white/5">
                                                {Object.keys(dataset.sampleData[0]).map((key) => (
                                                    <th key={key} className="px-8 py-6 text-xs font-bold text-dc-gold uppercase tracking-widest border-b border-white/5 whitespace-nowrap">{key}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {dataset.sampleData.slice(0, 10).map((row, i) => (
                                                <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors group/row">
                                                    {Object.values(row).map((val: any, j) => (
                                                        <td key={j} className="px-8 py-5 text-[11px] text-slate-300 font-medium group-hover/row:text-white transition-colors">{String(val)}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="p-6 bg-white/5 text-center relative z-10 border-t border-white/5">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nexus Terminal / Segmented Data Extraction Complete</p>
                                </div>
                            </div>
                        </section>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'viz' && (
                    <motion.div
                      key="viz"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-12"
                    >
                      <div className="grid md:grid-cols-5 gap-12">
                        <div className="md:col-span-3 bg-white p-12 rounded-[40px] border border-slate-200">
                          <h4 className="text-xs font-bold text-dc-blue uppercase tracking-widest mb-12">Magnitude Distribution</h4>
                          <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={[
                                { name: 'Instances', value: dataset.instancesCount },
                                { name: 'D-Feat', value: dataset.featuresCount * 100 }
                              ]}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 700, fill: '#475569' }} />
                                <YAxis hide />
                                <Tooltip 
                                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', fontSize: '12px', fontWeight: 700 }}
                                  cursor={{ fill: '#f8fafc' }}
                                />
                                <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                                  { [0, 1].map((_, index) => <Cell key={index} fill={index === 0 ? '#002d72' : '#ffd200'} />) }
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        <div className="md:col-span-2 bg-[#0a1128] p-12 rounded-[40px] flex flex-col items-center justify-center border border-white/10 relative shadow-2xl">
                          <h4 className="text-[14px] font-bold text-white uppercase tracking-[0.25em] mb-12">Attribute Ratio</h4>
                          <div className="h-[250px] w-full relative">
                             <ResponsiveContainer width="100%" height="100%">
                               <PieChart>
                                  <Pie
                                    data={attrStats}
                                    innerRadius={75}
                                    outerRadius={110}
                                    paddingAngle={0}
                                    dataKey="value"
                                    stroke="#0a1128"
                                    strokeWidth={3}
                                  >
                                     {attrStats.map((entry, index) => (
                                       <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#ffd200' : '#3b82f6'} className="outline-none" />
                                     ))}
                                  </Pie>
                                  <Tooltip 
                                    contentStyle={{ 
                                      borderRadius: '16px', 
                                      border: 'none', 
                                      backgroundColor: '#1e293b', 
                                      color: '#fff', 
                                      fontSize: '13px', 
                                      fontWeight: 600, 
                                      padding: '12px 20px',
                                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)'
                                    }}
                                    itemStyle={{ color: '#fff' }}
                                  />
                               </PieChart>
                             </ResponsiveContainer>
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-10 mt-12">
                             {attrStats.map((stat, i) => (
                               <div key={i} className="flex items-center gap-4">
                                 <div className={cn("w-4 h-4 rounded-full ring-4 ring-white/10", i % 2 === 0 ? "bg-[#ffd200]" : "bg-[#3b82f6]")} />
                                 <span className="text-[12px] font-bold text-white uppercase tracking-widest">{stat.name}</span>
                               </div>
                             ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Conversation/Comments Section */}
            <div className="mt-16 bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden mb-32">
              <div className="px-12 py-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                 <h3 className="text-xs font-black text-dc-blue uppercase tracking-[0.3em] flex items-center gap-3 italic">
                   <MessageSquare size={18} /> Research Dialogue
                 </h3>
                 <span className="bg-dc-blue text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{comments.length} Entries</span>
              </div>
              
              <div className="p-12 space-y-12">
                 {token ? (
                   <form onSubmit={handleAddComment} className="flex flex-col gap-6">
                      <textarea 
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Contribute your research notes or findings..."
                        className="w-full p-8 rounded-[32px] border border-slate-200 focus:ring-4 focus:ring-dc-blue/5 outline-none transition-all min-h-[160px] text-lg font-serif italic"
                      />
                      <button 
                        disabled={submittingComment}
                        className="self-end px-12 py-4 bg-dc-blue text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-dc-gold hover:text-dc-blue shadow-2xl shadow-dc-blue/10 transition-all disabled:opacity-50 active:scale-95"
                      >
                        {submittingComment ? 'Transmitting...' : 'Post Note'}
                      </button>
                   </form>
                 ) : (
                   <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-12 rounded-[40px] text-center">
                      <p className="text-slate-400 mb-6 font-black uppercase text-[11px] tracking-[0.3em]">Identity required for dialogue</p>
                      <Link to="/contribute" className="px-8 py-3 bg-dc-blue text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-dc-blue/20">Sign In to Respond</Link>
                   </div>
                 )}

                 <div className="space-y-10">
                   {comments.length > 0 ? comments.map((comment, i) => (
                     <div key={i} className="flex gap-8 group">
                       <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 shadow-sm shrink-0 overflow-hidden p-1">
                          <div className="w-full h-full rounded-xl bg-slate-50 flex items-center justify-center font-display font-black text-dc-blue uppercase text-xl italic italic">
                             {comment.username.charAt(0)}
                          </div>
                       </div>
                       <div className="flex-1">
                          <div className="flex items-center gap-4 mb-3">
                             <span className="font-black text-dc-blue text-sm uppercase tracking-widest">{comment.username}</span>
                             <span className="w-1 h-1 bg-slate-200 rounded-full" />
                             <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">{new Date(comment.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="text-[17px] text-slate-600 leading-relaxed font-serif italic bg-slate-50/50 p-8 rounded-[32px] border border-transparent group-hover:border-slate-100 group-hover:bg-white transition-all shadow-hover">
                             {comment.content}
                          </div>
                       </div>
                     </div>
                   )) : (
                     <div className="text-center py-20 opacity-20 grayscale transition-all hover:opacity-40">
                       <MessageSquare size={64} className="mx-auto mb-6 text-dc-blue" strokeWidth={1} />
                       <p className="font-black uppercase tracking-[0.5em] text-dc-blue italic">Silence in the archive</p>
                     </div>
                   )}
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
