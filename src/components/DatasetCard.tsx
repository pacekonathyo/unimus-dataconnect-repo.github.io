import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, BarChart, Calendar, ChevronRight, Download, Database } from 'lucide-react';
import { Dataset } from '../constants';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface DatasetCardProps {
  dataset: Dataset;
  index: number;
  key?: string | number;
}

export function DatasetCard({ dataset, index }: DatasetCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative bg-white rounded-[32px] border border-slate-200 overflow-hidden hover:shadow-2xl hover:shadow-dc-blue/10 transition-all duration-500 flex flex-col h-full active:scale-[0.98]"
    >
      <div className="relative h-48 overflow-hidden bg-slate-100">
        <div className="absolute inset-0 bg-gradient-to-t from-dc-blue/60 to-transparent z-10" />
        {dataset.imageUrl ? (
          <img 
            src={dataset.imageUrl} 
            alt={dataset.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-dc-blue/5">
             <Database size={48} className="text-dc-blue/10" />
          </div>
        )}
        <div className="absolute top-4 left-4 z-20 flex gap-2">
           <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-dc-blue shadow-sm">
             {dataset.task}
           </span>
        </div>
        <div className="absolute bottom-4 left-6 z-20">
           <h3 className="text-xl font-display font-black text-white italic tracking-tight group-hover:text-dc-gold transition-colors">
              {dataset.name}
           </h3>
        </div>
      </div>

      <div className="p-8 flex flex-col flex-1">
        <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-3 italic">
          {dataset.abstract}
        </p>

        <div className="grid grid-cols-2 gap-4 mt-auto mb-8 border-t border-slate-50 pt-6">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Instances</span>
            <div className="flex items-center gap-2 text-dc-blue font-bold">
               <FileText size={14} className="text-dc-gold" />
               <span className="tabular-nums">{dataset.instancesCount.toLocaleString()}</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Attributes</span>
            <div className="flex items-center gap-2 text-dc-blue font-bold">
               <BarChart size={14} className="text-dc-gold" />
               <span className="tabular-nums">{dataset.featuresCount}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] font-black text-dc-blue uppercase">
               {dataset.area.charAt(0)}
            </div>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">{dataset.area}</span>
          </div>
          <Link 
            to={`/dataset/${dataset.id}`}
            className="w-10 h-10 rounded-full bg-dc-blue text-white flex items-center justify-center hover:bg-dc-gold hover:text-dc-blue transition-all shadow-lg active:scale-90"
          >
            <ChevronRight size={20} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
