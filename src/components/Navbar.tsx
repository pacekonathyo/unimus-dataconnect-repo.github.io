import React from 'react';
import { Database, Upload, Info, Github, User, Menu } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { getAuthUser, removeAuthToken } from '../lib/api';
import { cn } from '../lib/utils';

export function Navbar() {
  const user = getAuthUser();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isLight = !isHome || scrolled;

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
      isLight 
        ? "py-3 px-4 md:px-8 bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm" 
        : "py-6 px-4 md:px-10 bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-4 group">
          <div className={cn(
            "p-2.5 rounded-xl transition-all duration-500 shadow-lg",
            isLight ? "bg-dc-blue text-dc-gold" : "bg-dc-gold text-dc-blue group-hover:rotate-12"
          )}>
            <Database className="w-6 h-6" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col">
            <span className={cn(
              "text-2xl font-display font-black tracking-tighter leading-none transition-colors",
              isLight ? "text-dc-blue" : "text-white"
            )}>UNIMUS DataConnect</span>
            <span className={cn(
              "text-[10px] font-bold tracking-[0.25em] uppercase transition-colors opacity-80",
              isLight ? "text-slate-500" : "text-dc-gold"
            )}>Collaborative DML Hub</span>
          </div>
        </Link>
        
        <div className="hidden lg:flex items-center gap-10">
          <div className={cn(
            "flex items-center gap-8 text-[11px] font-black uppercase tracking-widest",
            isLight ? "text-slate-600" : "text-white/90"
          )}>
            <Link to="/" className="hover:text-dc-gold transition-all relative group py-2">
              Datasets
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-dc-gold transition-all group-hover:w-full" />
            </Link>
            <Link to="/about" className="hover:text-dc-gold transition-all relative group py-2">
              About
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-dc-gold transition-all group-hover:w-full" />
            </Link>
            {user && (
              <Link to="/dashboard" className="hover:text-dc-gold transition-all relative group py-2">
                Dashboard
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-dc-gold transition-all group-hover:w-full" />
              </Link>
            )}
          </div>

          <div className="flex items-center gap-5 border-l border-slate-200/20 pl-10">
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/settings" className={cn(
                  "p-2 rounded-full transition-all",
                  isLight ? "bg-slate-100 text-dc-blue hover:bg-dc-blue hover:text-white" : "bg-white/10 text-white hover:bg-white/20"
                )}>
                  <User size={18} />
                </Link>
                <button 
                  onClick={() => {
                    removeAuthToken();
                    window.location.href = '/';
                  }}
                  className={cn(
                    "px-5 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all",
                    isLight 
                      ? "bg-slate-900 text-white hover:bg-dc-blue" 
                      : "bg-white/10 text-white border border-white/20 hover:bg-white hover:text-dc-blue"
                  )}
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/contribute" className={cn(
                "px-7 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-xl",
                isLight 
                  ? "bg-dc-blue text-white hover:shadow-dc-blue/20" 
                  : "bg-dc-gold text-dc-blue hover:bg-white hover:shadow-dc-gold/30"
              )}>
                Sign In
              </Link>
            )}
          </div>
        </div>

        <button className={cn("lg:hidden p-2 rounded-lg", isLight ? "text-dc-blue" : "text-white")}>
          <Menu size={24} />
        </button>
      </div>
    </nav>
  );
}
