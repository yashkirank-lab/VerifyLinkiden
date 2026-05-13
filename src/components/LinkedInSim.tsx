import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Linkedin, Loader2, Search, ExternalLink, ShieldAlert, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface Job {
  id: string;
  title: string;
  company: string;
  url: string;
  suspicious?: boolean;
}

interface LinkedInSimProps {
  onSelect: (url: string) => void;
}

export function LinkedInSim({ onSelect }: LinkedInSimProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);

  const connect = async () => {
    setLoading(true);
    // Simulate API delay
    await new Promise(r => setTimeout(r, 1500));
    const res = await fetch('/api/linkedin/saved-jobs');
    const data = await res.json();
    setJobs(data);
    setIsConnected(true);
    setLoading(false);
  };

  return (
    <div className="bg-[#141416] border border-zinc-800 rounded-xl p-5 h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <h2 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none">Saved Jobs Queue</h2>
        {!isConnected && (
          <button
            onClick={connect}
            disabled={loading}
            className="text-[10px] font-bold text-blue-500 hover:text-blue-400 disabled:opacity-50 transition-all flex items-center gap-2 uppercase tracking-widest"
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Linkedin className="w-3 h-3" />}
            Connect
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto pr-1 overflow-x-hidden min-h-0 custom-scrollbar">
        <AnimatePresence mode="wait">
          {isConnected ? (
            <motion.div
              key="job-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-2"
            >
              {jobs.map((job) => (
                <button 
                  key={job.id}
                  className="w-full text-left group flex items-center gap-3 p-3 bg-black/40 rounded border border-zinc-900 hover:border-blue-500/30 hover:bg-black/80 transition-all cursor-pointer"
                  onClick={() => onSelect(job.url)}
                >
                  <div className="w-8 h-8 bg-zinc-900 rounded flex items-center justify-center shrink-0 border border-zinc-800 group-hover:border-blue-500/30 transition-colors">
                    <Linkedin className="w-3 h-3 text-zinc-600 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="text-[11px] font-bold truncate text-zinc-100 group-hover:text-white transition-colors">{job.title}</div>
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] text-zinc-500 uppercase tracking-widest truncate">{job.company}</span>
                       {job.suspicious && (
                         <div className="flex items-center gap-1">
                           <div className="w-px h-2 bg-zinc-800" />
                           <ShieldAlert className="w-2.5 h-2.5 text-red-500 shrink-0" />
                         </div>
                       )}
                    </div>
                  </div>
                  <div className="w-6 h-6 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                    <ArrowRight className="w-3 h-3 text-blue-500" />
                  </div>
                </button>
              ))}
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-zinc-800/50 rounded-lg p-6 text-center">
              <Linkedin className="w-8 h-8 text-zinc-800 mb-2" />
              <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold font-sans">
                Sandbox Portal Restricted
              </p>
              <p className="text-[9px] text-zinc-700 mt-1">Connect to authorize LinkedIn simulation</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
