import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface RedFlagsProps {
  flags: string[];
  steps: string[];
  verdict: 'Safe' | 'Unsafe' | 'Caution';
}

export function RedFlags({ flags, steps, verdict }: RedFlagsProps) {
  return (
    <div className="space-y-8 w-full">
      <section>
        <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">Critical Vulnerabilities</h3>
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {flags.map((flag, i) => (
              <motion.div
                key={flag}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-3 bg-red-950/20 border border-red-900/30 rounded"
              >
                <div className="text-[10px] font-bold text-red-400 mb-1 leading-none uppercase tracking-widest">Vector Detected</div>
                <p className="text-[10px] text-red-200/60 leading-normal">{flag}</p>
              </motion.div>
            ))}
          </AnimatePresence>
          {flags.length === 0 && (
            <div className="p-3 bg-green-950/10 border border-green-900/20 rounded">
              <p className="text-[10px] text-green-500/60 uppercase font-bold tracking-widest">Pattern Integrity Nominal</p>
            </div>
          )}
        </div>
      </section>

      <section>
        <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">Safe Next Steps</h3>
        <div className="space-y-3">
          {steps.map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 + 0.3 }}
              className="p-3 bg-zinc-900/50 border border-zinc-800 rounded group hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-zinc-300 font-medium">{step}</span>
                <ChevronRight className="w-3 h-3 text-zinc-600 group-hover:text-blue-400 transition-colors" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <div className={cn(
        "p-5 rounded-xl border flex flex-col gap-2",
        verdict === 'Safe' ? "bg-green-500/5 border-green-500/10" : 
        verdict === 'Unsafe' ? "bg-red-500/5 border-red-500/10" : 
        "bg-amber-500/5 border-amber-500/10"
      )}>
        <div className="flex items-center justify-between">
          <span className="text-[9px] uppercase font-bold tracking-[0.2em] opacity-40">System Verdict</span>
          <span className={cn(
            "text-[10px] font-black tracking-widest px-2 py-0.5 rounded",
            verdict === 'Safe' ? "bg-green-500 text-white" : 
            verdict === 'Unsafe' ? "bg-red-500 text-white" : 
            "bg-amber-500 text-white"
          )}>
            {verdict.toUpperCase()}
          </span>
        </div>
        <p className="text-[10px] opacity-40 leading-relaxed font-sans italic pt-2 border-t border-white/5">
          Validation concluded via multi-modal synthesis and Search Grounding.
        </p>
      </div>
    </div>
  );
}
