import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Shield, Scan, Globe, Database, Cpu } from 'lucide-react';

const STAGES = [
  { id: 'ocr', label: 'Extracting visual metadata...', icon: Scan, progress: 20 },
  { id: 'url', label: 'Tracing job origin URL...', icon: Globe, progress: 40 },
  { id: 'knowledge', label: 'Consulting corporate indices...', icon: Database, progress: 60 },
  { id: 'logic', label: 'Evaluating logical integrity...', icon: Cpu, progress: 85 },
  { id: 'score', label: 'Synthesizing trust score...', icon: Shield, progress: 95 }
];

interface AnalysisLoaderProps {
  onComplete?: () => void;
}

export function AnalysisLoader() {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStage((prev) => {
        if (prev < STAGES.length - 1) return prev + 1;
        return prev;
      });
    }, 1800); // Progress through stages every 1.8s for visual feedback
    
    return () => clearInterval(interval);
  }, []);

  const stage = STAGES[currentStage];
  const Icon = stage.icon;

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center h-full space-y-8">
      <div className="relative">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="w-32 h-32 rounded-full border border-blue-500/20 flex items-center justify-center"
        >
          <div className="w-24 h-24 rounded-full border-t border-blue-500" />
        </motion.div>
        <div className="absolute inset-0 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="text-blue-500"
            >
              <Icon className="w-8 h-8" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="space-y-4 w-full max-w-xs">
        <div className="flex items-center justify-between text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">
          <span>Engine Active</span>
          <span className="text-zinc-300">{stage.progress}%</span>
        </div>
        <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${stage.progress}%` }}
            transition={{ duration: 1 }}
            className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
          />
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={stage.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-xs text-zinc-400 font-medium tracking-wide h-4"
          >
            {stage.label}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
        <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />
        <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Processing Data Vectors</span>
      </div>
    </div>
  );
}
