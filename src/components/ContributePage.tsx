import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Upload, CheckCircle2, HelpCircle, LogIn, Mail, Lock, Github, Globe, Fingerprint, UserPlus, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { apiFetch, setAuthToken, getAuthToken, removeAuthToken } from '../lib/api';
import { cn } from '../lib/utils';

export function ContributePage() {
  const [submitted, setSubmitted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!getAuthToken());
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form states for dataset
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [abstract, setAbstract] = useState('');
  const [task, setTask] = useState('Classification');
  const [area, setArea] = useState('Biology');
  const [attributeType, setAttributeType] = useState('Real');
  const [instancesCount, setInstancesCount] = useState<number>(0);
  const [featuresCount, setFeaturesCount] = useState<number>(0);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [doi, setDoi] = useState('');
  const [donatedBy, setDonatedBy] = useState('');
  const [citation, setCitation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [ethicalClearance, setEthicalClearance] = useState('');
  const [ethicalStatement, setEthicalStatement] = useState('');
  const [attributes, setAttributes] = useState<{ name: string; type: string; description: string }[]>([]);
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');

  const addAttribute = () => {
    setAttributes([...attributes, { name: '', type: 'Real', description: '' }]);
  };

  const removeAttribute = (index: number) => {
    setAttributes(attributes.filter((_, i) => i !== index));
  };

  const updateAttribute = (index: number, field: string, value: string) => {
    const newAttrs = [...attributes];
    (newAttrs[index] as any)[field] = value;
    setAttributes(newAttrs);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const url = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body = authMode === 'login' ? { email, password } : { username, email, password };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      if (authMode === 'login') {
        setAuthToken(data.token);
        setIsLoggedIn(true);
      } else {
        setAuthMode('login');
        setError('Account created! Please log in.');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    setIsLoggedIn(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch('/api/datasets', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          abstract,
          task,
          area,
          attributeType,
          instancesCount,
          featuresCount,
          year,
          doi,
          donatedBy,
          citation,
          imageUrl,
          ethicalClearance,
          ethicalStatement,
          attributes,
          visibility
        })
      });

      if (!res.ok) throw new Error('Submission failed');
      setSubmitted(true);
      window.scrollTo(0, 0);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex items-center justify-center px-6 py-20 bg-slate-50 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
           <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-dc-blue rounded-full blur-[120px]" />
           <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-dc-gold rounded-full blur-[120px]" />
        </div>

        <div className="max-w-md w-full relative z-10">
          <div className="bg-white p-12 rounded-[40px] shadow-2xl border border-slate-100 backdrop-blur-xl">
            <div className="text-center mb-12">
              <div className="w-20 h-20 bg-dc-blue rounded-[28px] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-dc-blue/20">
                {authMode === 'login' ? <LogIn className="w-10 h-10 text-white" /> : <UserPlus className="w-10 h-10 text-white" />}
              </div>
              <h1 className="text-3xl font-display font-black text-dc-blue tracking-tighter">
                {authMode === 'login' ? 'Panel Login' : 'Buat Akun'}
              </h1>
              <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em] mt-3">Sistem Kontribusi DataConnect</p>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-8 p-5 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs font-bold rounded-2xl flex items-center gap-4 italic"
                >
                  <AlertCircle size={18} className="shrink-0" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleAuth} className="space-y-8">
              {authMode === 'register' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Username</label>
                  <div className="relative group">
                    <Fingerprint className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-dc-blue transition-colors" size={20} />
                    <input 
                      required
                      type="text" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Contoh: ilham_01"
                      className="w-full pl-14 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-dc-blue/5 focus:border-dc-blue focus:bg-white outline-none transition-all font-bold text-sm text-slate-700 placeholder:text-slate-400"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Alamat Email</label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-dc-blue transition-colors" size={20} />
                  <input 
                    required
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@institusi.edu"
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-dc-blue/5 focus:border-dc-blue focus:bg-white outline-none transition-all font-bold text-sm text-slate-700 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-dc-blue transition-colors" size={20} />
                  <input 
                    required
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-dc-blue/5 focus:border-dc-blue focus:bg-white outline-none transition-all font-bold text-sm text-slate-700 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-5 bg-dc-blue text-white font-black rounded-2xl uppercase text-[11px] tracking-[0.3em] hover:bg-dc-gold hover:text-dc-blue transition-all shadow-2xl shadow-dc-blue/20 active:scale-[0.98] disabled:opacity-50 italic"
              >
                {loading ? 'Sedang Memproses...' : (authMode === 'login' ? 'Masuk Sekarang' : 'Daftar Akun')}
              </button>
            </form>

            <div className="mt-12 text-center">
              <button 
                onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                className="text-[10px] font-black text-dc-blue uppercase tracking-widest hover:text-dc-gold transition-colors"
              >
                {authMode === 'login' ? "Belum punya akun? Daftar" : "Sudah punya akun? Login"}
              </button>
            </div>
          </div>
          
          <div className="mt-10 text-center">
            <Link to="/" className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-dc-blue transition-all flex items-center justify-center gap-3">
              <ArrowLeft size={16} /> Kembali ke Beranda
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  if (submitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex items-center justify-center px-6 py-20 bg-slate-50"
      >
        <div className="max-w-2xl w-full bg-white p-16 rounded-[40px] shadow-2xl border border-slate-100 text-center">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-10 border border-green-100">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>
          <h1 className="text-4xl font-display font-black text-dc-blue italic tracking-tighter mb-4">Pengiriman Berhasil</h1>
          <p className="text-slate-400 text-lg font-serif italic mb-12 text-balance leading-relaxed">
            Data Anda telah berhasil dikirim untuk ditinjau. Tim kami akan melakukan verifikasi dalam waktu dekat.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
                onClick={() => setSubmitted(false)}
                className="px-10 py-5 bg-white border-2 border-slate-100 text-dc-blue font-black rounded-2xl uppercase text-[11px] tracking-widest hover:border-dc-blue transition-all active:scale-95 shadow-sm"
            >
                Kirim Data Lainnya
            </button>
            <Link 
                to="/" 
                className="px-10 py-5 bg-dc-blue text-white font-black rounded-2xl uppercase text-[11px] tracking-widest hover:bg-dc-gold hover:text-dc-blue transition-all active:scale-95 shadow-xl shadow-dc-blue/10"
            >
                Lihat Repository
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  const Section = ({ title, index, children, required }: { title: string, index: string, children: React.ReactNode, required?: boolean }) => (
    <div className="bg-white border-2 border-slate-100 rounded-[48px] p-10 md:p-16 mb-16 shadow-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-12 opacity-[0.03] text-dc-blue group-hover:scale-110 transition-transform duration-1000 -z-0">
         <Plus size={200} />
      </div>
      <div className="flex flex-col md:flex-row md:items-center gap-6 mb-16 relative z-10">
        <div className="w-14 h-14 rounded-2xl bg-dc-blue/5 border-2 border-dc-blue/10 flex items-center justify-center text-dc-blue font-bold text-lg">{index}</div>
        <h2 className="text-2xl font-display font-black tracking-tight text-dc-blue leading-none">
          {title} {required && <span className="text-dc-gold font-serif not-italic">*</span>}
        </h2>
      </div>
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto px-6 py-40 relative"
    >
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-dc-blue/5 rounded-full blur-[100px] -mr-48 -mt-24 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-dc-gold/5 rounded-full blur-[100px] -ml-48 -mb-24 pointer-events-none" />

      <div className="flex justify-between items-center mb-24 px-4 relative z-10">
        <Link to="/" className="inline-flex items-center gap-3 text-slate-400 hover:text-dc-blue font-black transition-all text-[11px] uppercase tracking-[0.2em] group">
            <ArrowLeft size={18} className="group-hover:-translate-x-2 transition-transform" /> Repository Global
        </Link>
        <button 
            onClick={handleLogout}
            className="text-[10px] font-black text-red-300 hover:text-red-500 uppercase tracking-widest flex items-center gap-3 transition-colors"
        >
            Keluar Sesi
        </button>
      </div>

      <header className="mb-24 px-4 relative z-10">
        <h1 className="text-6xl md:text-8xl font-display font-black text-dc-blue italic tracking-tighter leading-[0.8] mb-10">
          Form / <br />Kontribusi
        </h1>
        <div className="flex flex-col md:flex-row md:items-center gap-8">
            <div className="h-1 w-24 bg-dc-gold" />
            <p className="text-slate-400 max-w-xl text-lg font-serif italic border-l-0 pl-0 py-0">
              Silakan isi formulir di bawah ini untuk berkontribusi pada repository dataset Machine Learning kami.
            </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-0 relative z-10">
        <Section title="Informasi Dasar" index="01" required>
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Nama Dataset</label>
                    <input 
                        required
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Contoh: Wisconsin Breast Cancer (Diagnostic)"
                        className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 focus:border-dc-blue focus:bg-white outline-none transition-all placeholder:text-slate-400"
                    />
                </div>
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Tahun Publikasi</label>
                    <input 
                        type="number" 
                        value={year}
                        onChange={(e) => setYear(parseInt(e.target.value) || 2024)}
                        className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 focus:border-dc-blue focus:bg-white outline-none transition-all"
                    />
                </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Deskripsi Singkat</label>
              <textarea 
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan secara singkat tentang dataset ini..."
                className="w-full px-10 py-8 bg-slate-50/50 border-2 border-slate-100 rounded-[40px] font-serif italic text-xl text-slate-700 focus:border-dc-blue focus:bg-white outline-none transition-all resize-none placeholder:text-slate-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Tugas Utama (Task)</label>
                    <select 
                        value={task}
                        onChange={(e) => setTask(e.target.value)}
                        className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 outline-none appearance-none cursor-pointer hover:border-dc-blue transition-all"
                    >
                        <option>Classification</option>
                        <option>Regression</option>
                        <option>Clustering</option>
                        <option>Other</option>
                    </select>
                </div>
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Bidang Domain</label>
                    <select 
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 outline-none appearance-none cursor-pointer hover:border-dc-blue transition-all"
                    >
                        <option>Biology</option>
                        <option>Business</option>
                        <option>Computer Science</option>
                        <option>Engineering</option>
                        <option>Health and Medicine</option>
                        <option>Social Science</option>
                        <option>Other</option>
                    </select>
                </div>
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Tipe Atribut</label>
                    <select 
                        value={attributeType}
                        onChange={(e) => setAttributeType(e.target.value)}
                        className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 outline-none appearance-none cursor-pointer hover:border-dc-blue transition-all"
                    >
                        <option>Real</option>
                        <option>Integer</option>
                        <option>Categorical</option>
                        <option>Mixed</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Jumlah Baris (Instances)</label>
                    <input 
                        type="number" 
                        value={instancesCount}
                        onChange={(e) => setInstancesCount(parseInt(e.target.value) || 0)}
                        className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 outline-none focus:border-dc-blue focus:bg-white transition-all"
                    />
                </div>
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Jumlah Kolom (Features)</label>
                    <input 
                        type="number" 
                        value={featuresCount}
                        onChange={(e) => setFeaturesCount(parseInt(e.target.value) || 0)}
                        className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 outline-none focus:border-dc-blue focus:bg-white transition-all"
                    />
                </div>
            </div>
          </div>
        </Section>

        <Section title="Pengaturan Privasi" index="02">
          <div className="space-y-12">
            <p className="text-lg text-slate-500 font-serif italic max-w-2xl">
              Tentukan siapa saja yang dapat mengakses dataset ini di platform.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              <button 
                type="button"
                onClick={() => setVisibility('public')}
                className={cn(
                  "px-10 py-10 rounded-[44px] border-2 transition-all text-left group relative overflow-hidden",
                  visibility === 'public' 
                    ? "border-dc-blue bg-dc-blue text-white shadow-2xl shadow-dc-blue/20" 
                    : "border-slate-100 bg-white hover:border-dc-blue/20"
                )}
              >
                <div className={cn(
                  "font-bold text-xs uppercase tracking-widest mb-4",
                  visibility === 'public' ? "text-dc-gold" : "text-dc-blue"
                )}>01. Publik</div>
                <div className="text-xl font-display font-black tracking-tighter leading-none mb-2">Terbuka Untuk Umum</div>
                <div className={cn(
                  "text-xs font-semibold uppercase tracking-widest",
                   visibility === 'public' ? "text-white/70" : "text-slate-500"
                )}>Akses: Universal</div>
              </button>
              <button 
                type="button"
                onClick={() => setVisibility('private')}
                className={cn(
                  "px-10 py-10 rounded-[44px] border-2 transition-all text-left group relative overflow-hidden",
                  visibility === 'private' 
                    ? "border-dc-blue bg-dc-blue text-white shadow-2xl shadow-dc-blue/20" 
                    : "border-slate-100 bg-white hover:border-dc-blue/20"
                )}
              >
                <div className={cn(
                  "font-bold text-xs uppercase tracking-widest mb-4",
                  visibility === 'private' ? "text-dc-gold" : "text-dc-blue"
                )}>02. Privat</div>
                <div className="text-xl font-display font-black tracking-tighter leading-none mb-2">Terbatas / Internal</div>
                <div className={cn(
                  "text-xs font-semibold uppercase tracking-widest",
                   visibility === 'private' ? "text-white/70" : "text-slate-500"
                )}>Akses: Terbatas</div>
              </button>
            </div>
          </div>
        </Section>

        <Section title="Penulis & Referensi" index="03">
          <div className="space-y-12">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Nama Pendonor / Penulis Utama</label>
              <input 
                type="text" 
                value={donatedBy}
                onChange={(e) => setDonatedBy(e.target.value)}
                placeholder="Dr. Hans Müller, Institute of Computational Intelligence"
                className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 focus:border-dc-blue focus:bg-white outline-none transition-all placeholder:text-slate-400"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Format Sitasi (Header)</label>
              <textarea 
                rows={2}
                value={citation}
                onChange={(e) => setCitation(e.target.value)}
                placeholder='Müller, H. "Neural Networks for..." Journal of Tech, 2024.'
                className="w-full px-10 py-10 bg-slate-50/50 border-2 border-slate-100 rounded-[40px] font-serif italic text-xl text-slate-700 outline-none focus:border-dc-blue focus:bg-white transition-all resize-none placeholder:text-slate-400"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">DOI / Identifier</label>
              <input 
                type="text" 
                value={doi}
                onChange={(e) => setDoi(e.target.value)}
                placeholder="Contoh: 10.1038/s41586-020-2012-7"
                className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 focus:border-dc-blue focus:bg-white outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>
        </Section>

        <Section title="Gambar Sampul" index="04">
            <div className="space-y-12">
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">URL Gambar Sampul (Link Web)</label>
                    <div className="relative group">
                        <Globe className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-dc-blue transition-colors" size={20} />
                        <input 
                            type="url" 
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            placeholder="https://images.unsplash.com/photo-example"
                            className="w-full pl-16 pr-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 outline-none focus:border-dc-blue transition-all placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {imageUrl && (
                    <div className="mt-8 p-1 rounded-[40px] border-4 border-slate-50 relative overflow-hidden bg-white shadow-2xl">
                        <div className="absolute top-4 right-8 bg-dc-blue text-white px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest z-10 border border-white/20">Preview Node</div>
                        <div className="w-full h-80 rounded-[36px] overflow-hidden bg-slate-100">
                            <img 
                                src={imageUrl} 
                                alt="Preview" 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1599305090598-fe179d501c27?auto=format&fit=crop&q=80&w=800';
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </Section>

        <Section title="Detail Atribut" index="05">
            <div className="space-y-12">
                <p className="text-lg text-slate-500 font-serif italic max-w-2xl">Definisikan variabel atau kolom yang ada di dalam dataset ini.</p>
                
                <div className="space-y-6">
                  <AnimatePresence>
                    {attributes.map((attr, index) => (
                        <motion.div 
                          key={index}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="grid grid-cols-1 lg:grid-cols-12 gap-10 p-10 md:p-12 bg-white rounded-[40px] relative border-2 border-slate-100 group transition-all hover:border-dc-blue/20 hover:shadow-2xl hover:shadow-slate-200/50"
                        >
                            <div className="lg:col-span-4 space-y-3">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2">Nama Atribut</label>
                                <input 
                                    type="text"
                                    value={attr.name}
                                    onChange={(e) => updateAttribute(index, 'name', e.target.value)}
                                    placeholder="Contoh: usia, pendapatan"
                                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-dc-blue focus:bg-white transition-all placeholder:text-slate-400"
                                />
                            </div>
                            <div className="lg:col-span-3 space-y-3">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2">Tipe Data</label>
                                <select 
                                    value={attr.type}
                                    onChange={(e) => updateAttribute(index, 'type', e.target.value)}
                                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none appearance-none cursor-pointer hover:border-dc-blue transition-all"
                                >
                                    <option>Real</option>
                                    <option>Integer</option>
                                    <option>Categorical</option>
                                    <option>Date</option>
                                    <option>String</option>
                                </select>
                            </div>
                            <div className="lg:col-span-4 space-y-3">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest px-2">Keterangan / Satuan</label>
                                <input 
                                    type="text"
                                    value={attr.description}
                                    onChange={(e) => updateAttribute(index, 'description', e.target.value)}
                                    placeholder="Contoh: Dalam tahun, KG, dll"
                                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:border-dc-blue focus:bg-white transition-all placeholder:text-slate-400"
                                />
                            </div>
                            <div className="lg:col-span-1 flex items-end justify-center pb-2">
                                <button 
                                    type="button"
                                    onClick={() => removeAttribute(index)}
                                    className="w-12 h-12 flex items-center justify-center bg-red-50 text-red-300 hover:text-red-500 hover:bg-red-100 rounded-2xl transition-all active:scale-90"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <button 
                    type="button"
                    onClick={addAttribute}
                    className="w-full py-8 border-2 border-dashed border-slate-100 text-slate-300 font-black rounded-[40px] flex items-center justify-center gap-4 hover:bg-slate-50 hover:text-dc-blue hover:border-dc-blue/30 transition-all uppercase text-[10px] tracking-[0.3em] active:scale-98 italic"
                >
                    <Plus size={20} /> Tambah Atribut Baru
                </button>
            </div>
        </Section>

        <Section title="Etika & Legalitas" index="06">
            <div className="space-y-12">
                <p className="text-lg text-slate-400 font-serif italic max-w-2xl">
                  Harap berikan informasi mengenai etika penelitian dan persetujuan penggunaan data.
                </p>
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Persetujuan Etika (IRB)</label>
                    <input 
                        type="text" 
                        value={ethicalClearance}
                        onChange={(e) => setEthicalClearance(e.target.value)}
                        placeholder="Contoh: Nomor Protokol Etika #2024-X"
                        className="w-full px-8 py-5 bg-slate-50/50 border-2 border-slate-100 rounded-2xl font-bold text-sm text-slate-700 focus:border-dc-blue focus:bg-white outline-none transition-all placeholder:text-slate-400"
                    />
                </div>
                <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Pernyataan Etika</label>
                    <textarea 
                        rows={4}
                        value={ethicalStatement}
                        onChange={(e) => setEthicalStatement(e.target.value)}
                        placeholder="Jelaskan mengenai anonimitas data dan prosedur persetujuan partisipan..."
                        className="w-full px-10 py-10 bg-slate-50/50 border-2 border-slate-100 rounded-[40px] font-serif italic text-xl text-slate-700 outline-none focus:border-dc-blue focus:bg-white transition-all resize-none placeholder:text-slate-400"
                    />
                </div>
            </div>
        </Section>

        <div className="flex justify-center pt-24 pb-40">
          <button 
            type="submit"
            id="submit-dataset-btn"
            disabled={loading}
            className="px-24 py-8 bg-dc-blue text-white font-black rounded-[40px] uppercase text-sm tracking-[0.4em] hover:bg-dc-gold hover:text-dc-blue transition-all shadow-2xl shadow-dc-blue/30 active:scale-95 disabled:opacity-50 italic"
          >
            {loading ? 'Sedang Mengirim...' : 'Kirim Dataset Sekarang'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
