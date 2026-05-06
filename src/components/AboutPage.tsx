import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, GraduationCap, Users, ShieldCheck } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      <Link to="/" className="inline-flex items-center gap-3 text-slate-400 font-black uppercase text-[10px] tracking-[0.3em] hover:text-dc-blue transition-all mb-16 group active:scale-95">
        <ArrowLeft size={16} className="group-hover:-translate-x-2 transition-transform" /> Global Repository
      </Link>

      <section className="bg-white border-2 border-slate-100 rounded-[48px] shadow-2xl shadow-slate-200/50 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-12 opacity-[0.05] text-dc-blue pointer-events-none rotate-12">
           <BookOpen size={240} />
        </div>

        <div className="bg-dc-blue px-10 md:px-20 py-24 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-dc-blue to-dc-light-blue opacity-50" />
          <div className="relative z-10 max-w-4xl">
            <BookOpen size={48} className="text-dc-gold mb-10" />
            <h1 className="text-5xl md:text-7xl font-display font-black italic tracking-tighter leading-[0.85] mb-8">
              Misi
            </h1>
            <p className="text-blue-100 text-lg md:text-xl font-serif italic max-w-2xl border-l-4 border-dc-gold pl-8 py-2">
              Empowering the next generation of data-driven research through structural collaboration.
            </p>
          </div>
        </div>

        <div className="p-10 md:p-20 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4">
                <h2 className="text-xs font-black uppercase tracking-[0.4em] text-dc-gold mb-6 italic">Inisiasi & Visi</h2>
                <div className="h-1 w-20 bg-dc-blue mb-10" />
            </div>
            <div className="lg:col-span-8 space-y-10">
              <p className="text-xl md:text-2xl text-dc-blue font-display font-black italic leading-tight tracking-tight">
                "Inisiatif ini bermula dari pengamatan terhadap kendala akademik dalam memperoleh dataset penelitian yang relevan."
              </p>
              <div className="space-y-6 text-slate-500 font-serif text-lg leading-relaxed italic">
                <p>
                  DataConnect DML Repository hadir sebagai solusi arsip pembelajaran mesin terbuka yang dirancang untuk menyediakan dataset berkualitas tinggi bagi peneliti, mahasiswa, dan akademisi di seluruh dunia.
                </p>
                <p>
                  Sistem ini dikembangkan untuk mendukung inisiatif penelitian melalui pembagian hasil eksperimen, tolok ukur (benchmarks), serta mendorong kolaborasi di berbagai domain informatika dan kecerdasan buatan.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="bg-slate-50/50 p-12 rounded-[40px] border-2 border-slate-100 group hover:bg-white hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-dc-blue text-white rounded-2xl flex items-center justify-center mb-10 shadow-lg shadow-dc-blue/20">
                <GraduationCap size={32} />
              </div>
              <h3 className="text-xs font-black text-dc-blue uppercase tracking-[0.3em] mb-6 italic">01. Academic Support</h3>
              <p className="text-slate-500 font-medium leading-relaxed">
                Supported by the <strong className="text-dc-blue">Master of Informatics Study Program</strong> at <strong className="text-dc-blue">Universitas Muhammadiyah Semarang (UNIMUS)</strong>.
              </p>
            </div>
            <div className="bg-slate-50/50 p-12 rounded-[40px] border-2 border-slate-100 group hover:bg-white hover:shadow-xl transition-all">
              <div className="w-16 h-16 bg-dc-gold text-dc-blue rounded-2xl flex items-center justify-center mb-10 shadow-lg shadow-dc-gold/20">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-xs font-black text-dc-blue uppercase tracking-[0.3em] mb-6 italic">02. Logic & Quality</h3>
              <p className="text-slate-500 font-medium leading-relaxed">
                Every contributed dataset undergoes a rigorous review process ensuring metadata accuracy and adherence to international research standards.
              </p>
            </div>
          </div>

          <div className="pt-20 border-t-2 border-slate-50 flex flex-col items-center text-center">
             <div className="mb-12 hover:scale-105 transition-transform duration-700 px-6 filter grayscale contrast-125 opacity-60">
               <img 
                 src="https://s2informatika.unimus.ac.id/storage/settings/bGQ7nSnLaGpm3s4saqrYd7jEymUyM04mLS5DoFy7.jpg" 
                 alt="Program Studi Magister Informatika UNIMUS" 
                 className="h-32 md:h-40 object-contain"
                 referrerPolicy="no-referrer"
               />
             </div>
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] italic">© 2024 Nexus / DataConnect Repository • Distributed for Global Intelligence</p>
          </div>
        </div>
      </section>
    </div>
  );
}
