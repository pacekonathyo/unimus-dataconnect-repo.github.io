import { Filter, Users } from 'lucide-react';
import { TaskType, AreaType } from '../constants';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

interface SidebarProps {
  selectedTask: TaskType | 'All';
  setSelectedTask: (task: TaskType | 'All') => void;
  selectedArea: AreaType | 'All';
  setSelectedArea: (area: AreaType | 'All') => void;
  selectedAttrType: 'All' | 'Categorical' | 'Integer' | 'Real';
  setSelectedAttrType: (type: 'All' | 'Categorical' | 'Integer' | 'Real') => void;
  minInstances: number;
  setMinInstances: (val: number) => void;
  minFeatures: number;
  setMinFeatures: (val: number) => void;
  contributors?: any[];
}

export function Sidebar({ 
  selectedTask, 
  setSelectedTask, 
  selectedArea, 
  setSelectedArea,
  selectedAttrType,
  setSelectedAttrType,
  minInstances,
  setMinInstances,
  minFeatures,
  setMinFeatures,
  contributors = []
}: SidebarProps) {
  const tasks: (TaskType | 'All')[] = ['All', 'Classification', 'Regression', 'Clustering'];
  const areas: (AreaType | 'All')[] = ['All', 'Biology', 'Business', 'Health', 'Social Science', 'Physical Science', 'Other'];
  const attrTypes = ['All', 'Categorical', 'Integer', 'Real'];

  const clearFilters = () => {
    setSelectedTask('All');
    setSelectedArea('All');
    setSelectedAttrType('All');
    setMinInstances(0);
    setMinFeatures(0);
  };

  const isFiltered = selectedTask !== 'All' || selectedArea !== 'All' || selectedAttrType !== 'All' || minInstances > 0 || minFeatures > 0;

  return (
    <aside className="w-full lg:w-72 flex-shrink-0">
      <div className="sticky top-32 space-y-12">
        <div className="space-y-8">
          <div className="flex items-center justify-between pb-4 border-b-2 border-slate-100">
            <h3 className="text-xs font-black text-dc-blue uppercase tracking-[0.2em] flex items-center gap-3 italic">
              <Filter size={16} /> Filters
            </h3>
            {isFiltered && (
              <button 
                onClick={clearFilters}
                className="text-xs font-bold text-dc-gold hover:text-dc-blue cursor-pointer uppercase tracking-widest transition-colors"
              >
                Reset
              </button>
            )}
          </div>
          
          <div className="space-y-10">
            <section>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
                Category / Task
              </label>
              <div className="flex flex-col gap-1.5">
                {tasks.map((task) => (
                  <button
                    key={task}
                    onClick={() => setSelectedTask(task)}
                    className={cn(
                      "w-full text-left px-4 py-2.5 rounded-xl transition-all text-xs font-black uppercase tracking-widest border-2",
                      selectedTask === task 
                        ? "bg-dc-blue text-white border-dc-blue shadow-lg shadow-dc-blue/10" 
                        : "text-slate-500 border-transparent hover:border-slate-100 hover:bg-slate-50"
                    )}
                  >
                    {task}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
                Focus Area
              </label>
              <div className="flex flex-col gap-1.5">
                {areas.map((area) => (
                  <button
                    key={area}
                    onClick={() => setSelectedArea(area)}
                    className={cn(
                      "w-full text-left px-4 py-2.5 rounded-xl transition-all text-xs font-black uppercase tracking-widest border-2",
                      selectedArea === area 
                        ? "bg-dc-blue text-white border-dc-blue shadow-lg shadow-dc-blue/10" 
                        : "text-slate-500 border-transparent hover:border-slate-100 hover:bg-slate-50"
                    )}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
                Variable Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {attrTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedAttrType(type as any)}
                    className={cn(
                      "px-4 py-2.5 rounded-xl text-xs font-bold uppercase transition-all tracking-widest border-2 text-center",
                      selectedAttrType === type 
                        ? "bg-dc-blue text-white border-dc-blue shadow-lg shadow-dc-blue/10" 
                        : "text-slate-500 bg-white border-slate-100 hover:border-slate-200"
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">
                Scale & Scope
              </label>
              <div className="space-y-6">
                <div>
                  <label className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3 block">Minimum Instances</label>
                  <input 
                    type="number"
                    min="0"
                    value={minInstances || ''}
                    onChange={(e) => setMinInstances(Number(e.target.value))}
                    placeholder="0"
                    className="w-full px-5 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-xs font-bold text-slate-700 focus:ring-4 focus:ring-dc-blue/5 focus:border-dc-blue focus:bg-white outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3 block">Minimum Features</label>
                  <input 
                    type="number"
                    min="0"
                    value={minFeatures || ''}
                    onChange={(e) => setMinFeatures(Number(e.target.value))}
                    placeholder="0"
                    className="w-full px-5 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-xs font-bold text-slate-700 focus:ring-4 focus:ring-dc-blue/5 focus:border-dc-blue focus:bg-white outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>
            </section>
          </div>
        </div>

        {contributors.length > 0 && (
          <div className="pt-4">
            <h3 className="text-xs font-black text-dc-blue uppercase tracking-[0.2em] flex items-center gap-3 italic mb-8 border-b-2 border-slate-100 pb-4">
              <Users size={16} /> Curators
            </h3>
            <div className="space-y-5">
              {contributors.slice(0, 5).map((c) => (
                <Link 
                  to={`/contributor/${c.id}`} 
                  key={c.id} 
                  className="flex items-center gap-4 group cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden shrink-0 group-hover:scale-105 group-hover:shadow-md transition-all p-0.5">
                    <div className="w-full h-full rounded-[14px] bg-slate-50 flex items-center justify-center overflow-hidden">
                      {c.avatar_url ? (
                        <img src={c.avatar_url} alt={c.username} className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-[12px] font-black uppercase text-dc-blue italic">
                          {c.username.substring(0, 1)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-bold text-dc-blue truncate group-hover:text-dc-gold transition-colors italic">@{c.username}</div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{c.datasetCount} Submissions</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
