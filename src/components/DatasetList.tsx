import React, { useState, useMemo, useEffect } from 'react';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { TaskType, AreaType, Dataset } from '../constants';
import { Sidebar } from './Sidebar';
import { DatasetCard } from './DatasetCard';
import { motion, AnimatePresence } from 'motion/react';

export function DatasetList() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [contributors, setContributors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTask, setSelectedTask] = useState<TaskType | 'All'>('All');
  const [selectedArea, setSelectedArea] = useState<AreaType | 'All'>('All');
  const [selectedAttrType, setSelectedAttrType] = useState<'All' | 'Categorical' | 'Integer' | 'Real'>('All');
  const [minInstances, setMinInstances] = useState(0);
  const [minFeatures, setMinFeatures] = useState(0);
  const [sortBy, setSortBy] = useState<'newest' | 'instances' | 'features'>('newest');

  useEffect(() => {
    // Fetch Datasets
    fetch('/api/datasets')
      .then(res => res.json())
      .then(data => {
        const parsedData = data.map((ds: any) => ({
          ...ds,
          attributes: ds.attributes ? JSON.parse(ds.attributes) : [],
          sampleData: ds.sampleData ? JSON.parse(ds.sampleData) : []
        }));
        setDatasets(parsedData);
      })
      .catch(err => console.error("Failed to fetch datasets", err))
      .finally(() => setLoading(false));

    // Fetch Contributors
    fetch('/api/top-contributors')
      .then(res => res.json())
      .then(data => setContributors(data))
      .catch(err => console.error("Failed to fetch contributors", err));
  }, []);

  const filteredDatasets = useMemo(() => {
    if (!datasets) return [];
    return datasets.filter((ds) => {
      const matchesSearch = ds.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           ds.abstract.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           ds.area.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTask = selectedTask === 'All' || ds.task === selectedTask;
      const matchesArea = selectedArea === 'All' || ds.area === selectedArea;
      const matchesAttr = selectedAttrType === 'All' || (ds.attributeType && ds.attributeType.includes(selectedAttrType));
      const matchesInstances = ds.instancesCount >= minInstances;
      const matchesFeatures = ds.featuresCount >= minFeatures;
      
      return matchesSearch && matchesTask && matchesArea && matchesAttr && matchesInstances && matchesFeatures;
    }).sort((a, b) => {
      if (sortBy === 'newest') return b.year - a.year;
      if (sortBy === 'instances') return b.instancesCount - a.instancesCount;
      if (sortBy === 'features') return b.featuresCount - a.featuresCount;
      return 0;
    });
  }, [datasets, searchTerm, selectedTask, selectedArea, selectedAttrType, minInstances, minFeatures, sortBy]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedTask('All');
    setSelectedArea('All');
    setSelectedAttrType('All');
    setMinInstances(0);
    setMinFeatures(0);
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Design 2: Modern Hero Section */}
      <section className="relative pt-40 pb-20 overflow-hidden bg-dc-blue">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffd200_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-dc-gold rounded-full blur-[160px] opacity-20" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-dc-light-blue rounded-full blur-[160px] opacity-30" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-5xl"
          >
            <h1 className="text-5xl md:text-7xl font-display font-black text-white leading-[0.95] tracking-tighter mb-8 italic">
              Welcome to <span className="text-dc-gold">UNIMUS</span> DataConnect ML Hub Repository
            </h1>
            <p className="text-xl text-white/70 leading-relaxed max-w-4xl font-medium mb-12">
              Discover, analyze, and benchmark using high-quality standardized data science and machine learning datasets. All datasets are provided for research and educational purposes.
            </p>

            <div className="flex flex-col md:flex-row gap-2 bg-white/10 backdrop-blur-xl p-2 rounded-2xl border border-white/10 shadow-2xl">
              <div className="relative flex-1 group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-dc-gold transition-colors" size={24} />
                <input 
                  type="text"
                  placeholder="Query datasets, tasks, or research areas..."
                  className="w-full pl-16 pr-6 py-5 bg-transparent outline-none text-xl text-white placeholder:text-white/30 font-display"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button className="bg-dc-gold text-dc-blue px-10 py-5 rounded-xl font-black uppercase tracking-[0.2em] text-sm hover:bg-white transition-all shadow-lg active:scale-95">
                Search
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex flex-col lg:flex-row gap-16">
          <Sidebar 
            selectedTask={selectedTask} 
            setSelectedTask={setSelectedTask} 
            selectedArea={selectedArea}
            setSelectedArea={setSelectedArea}
            selectedAttrType={selectedAttrType}
            setSelectedAttrType={setSelectedAttrType}
            minInstances={minInstances}
            setMinInstances={setMinInstances}
            minFeatures={minFeatures}
            setMinFeatures={setMinFeatures}
            contributors={contributors}
          />
          
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-12">
              <div className="flex flex-col gap-1">
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-dc-blue/40">Results</h2>
                <div className="text-sm font-bold text-slate-400">
                  Found <span className="text-dc-blue">{filteredDatasets.length}</span> datasets
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200">
                  <ArrowUpDown size={14} className="text-slate-400" />
                  <select 
                    className="bg-transparent border-none text-[12px] font-black text-dc-blue outline-none pr-4 cursor-pointer uppercase tracking-tighter"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                  >
                    <option value="newest">Latest Uploads</option>
                    <option value="instances">Max Instances</option>
                    <option value="features">Max Features</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredDatasets.map((dataset, idx) => (
                  <DatasetCard key={dataset.id} dataset={dataset} index={idx} />
                ))}
              </AnimatePresence>
            </div>

            {filteredDatasets.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-32 bg-white rounded-[32px] border-2 border-dashed border-slate-200"
              >
                <div className="p-6 bg-slate-50 rounded-full mb-6">
                  <Search size={40} className="text-slate-300" />
                </div>
                <h3 className="text-2xl font-display font-black text-slate-800 mb-2 italic">Zero matches found</h3>
                <p className="text-slate-500 font-medium">Try broadening your research parameters or reset filters.</p>
                <button 
                  onClick={resetFilters}
                  className="mt-8 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-dc-blue transition-all"
                >
                  Clear all filters
                </button>
              </motion.div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
