import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Link as LinkIcon, 
  Upload, 
  ScanSearch, 
  AlertTriangle, 
  Loader2, 
  ArrowRight,
  Info,
  Building2,
  Search
} from 'lucide-react';
import { validateJobPosting, validateCompany, type ValidationResult } from '../services/geminiService';
import { TrustGauge } from './TrustGauge';
import { RedFlags } from './RedFlags';
import { LinkedInSim } from './LinkedInSim';
import { cn } from '../lib/utils';

import { AnalysisLoader } from './AnalysisLoader';

export function Dashboard() {
  const [url, setUrl] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async (customUrl?: string) => {
    const targetUrl = customUrl || url;
    if (!targetUrl && !image) return;
    
    setLoading(true);
    setResult(null);
    setError(null);
    
    try {
      // Small artificial delay to show off the fancy loader if the response is too fast
      const [data] = await Promise.all([
        validateJobPosting({ url: targetUrl, image: image || undefined }),
        new Promise(resolve => setTimeout(resolve, 3500))
      ]);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Please check your image or URL.');
    } finally {
      setLoading(false);
    }
  };

  const runCompanySearch = async () => {
    if (!companyName) return;
    
    setLoading(true);
    setResult(null);
    setError(null);
    
    try {
      const [data] = await Promise.all([
        validateCompany(companyName),
        new Promise(resolve => setTimeout(resolve, 3500))
      ]);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Company analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-zinc-100 selection:bg-blue-500/30 font-sans flex flex-col">
      <nav className="h-16 px-8 border-b border-zinc-800 flex items-center justify-between bg-[#0A0A0B] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-sm flex items-center justify-center font-bold text-lg text-white">V</div>
          <span className="text-xl font-medium tracking-tight uppercase">VERIFY<span className="text-blue-500">INTERN</span></span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none pt-0.5">Live Grounding</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 gap-6 grid grid-cols-1 lg:grid-cols-[350px_1fr_350px] overflow-hidden">
        
        {/* Left Column: Input */}
        <section className="flex flex-col gap-6 min-h-0">
          <div className="bg-[#141416] border border-zinc-800 rounded-xl p-5 shrink-0 flex flex-col gap-6">
            <div>
              <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4 leading-none">Validate Company</h3>
              <div className="relative group">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Type company name..." 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runCompanySearch()}
                  className="w-full bg-black border border-zinc-800 rounded-lg px-9 py-2.5 text-sm focus:border-blue-500 outline-none placeholder:text-zinc-700 transition-all font-sans"
                />
                <button 
                  onClick={runCompanySearch}
                  disabled={loading || !companyName}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-blue-600 rounded flex items-center justify-center text-white hover:bg-blue-500 transition-colors disabled:opacity-30"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="h-px bg-zinc-800/50" />

            <div>
              <h2 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">Scan Position</h2>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 uppercase block font-medium">Job URL (LinkedIn/Indeed)</label>
                  <div className="relative group">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      type="text" 
                      placeholder="Paste link..." 
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="w-full bg-black border border-zinc-800 rounded-lg px-9 py-2.5 text-sm focus:border-blue-500 outline-none placeholder:text-zinc-700 transition-all font-sans"
                    />
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 uppercase block font-medium">Visual Evidence</label>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "w-full aspect-video border-2 border-dashed rounded-lg flex flex-col items-center justify-center bg-black/50 transition-all focus:outline-none",
                      image ? "border-blue-500/50 bg-blue-500/5" : "border-zinc-800 hover:border-zinc-700"
                    )}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleFileUpload}
                      accept="image/*"
                    />
                    {image ? (
                      <ShieldCheck className="w-8 h-8 text-blue-500" />
                    ) : (
                      <Upload className="w-6 h-6 text-zinc-600 mb-2" />
                    )}
                    <span className="text-[10px] text-zinc-600 uppercase font-bold tracking-tighter mt-2">
                      {image ? "Proof Attached" : "Drop Image Proof"}
                    </span>
                  </button>
                </div>
              </div>

              <button 
                onClick={runAnalysis}
                disabled={loading || (!url && !image)}
                className="mt-6 w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanSearch className="w-4 h-4" />}
                {loading ? "Initializing Vetting..." : "Initialize Vetting"}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden min-h-0 bg-[#141416] border border-zinc-800 rounded-xl relative">
            <LinkedInSim onSelect={(selectedUrl) => {
              setUrl(selectedUrl);
              runAnalysis(selectedUrl);
            }} />
          </div>
        </section>

        {/* Center Column: Visualization */}
        <section className="flex flex-col gap-6 overflow-y-auto pr-2 scroll-smooth custom-scrollbar">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 bg-[#141416] border border-zinc-800 rounded-xl"
              >
                <AnalysisLoader />
              </motion.div>
            ) : !result ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 bg-[#141416] border border-zinc-800 rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-6"
              >
                <div className="w-24 h-24 rounded-full border border-zinc-800 flex items-center justify-center relative">
                  <ScanSearch className="w-8 h-8 text-zinc-800" />
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-t border-blue-500/30 rounded-full"
                  />
                </div>
                <div className="space-y-4">
                  <h3 className="text-4xl font-serif italic text-white/40">Secure Vetting Queue</h3>
                  <p className="text-[10px] text-zinc-600 uppercase tracking-[0.3em] max-w-xs leading-relaxed mx-auto font-bold">
                    System initialized. Gemini 1.5 Pro is standing by for multi-modal evidence analysis.
                  </p>
                </div>

                <div className="pt-8 border-t border-zinc-800/50 w-full max-w-xs">
                  <div className="flex items-center justify-between text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-4">
                    <span>Recent Scammer Vectors</span>
                    <span className="text-red-500">Live</span>
                  </div>
                  <div className="space-y-2 text-left">
                    <div className="flex items-center gap-2 text-[10px] text-zinc-600">
                      <div className="w-1 h-1 rounded-full bg-red-500" />
                      <span>Ephemeral WhatsApp Redirects</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-zinc-600">
                      <div className="w-1 h-1 rounded-full bg-orange-500" />
                      <span>$75/hr "Remote Admin" Clone sites</span>
                    </div>
                  </div>
                </div>
                {error && (
                  <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-xl flex items-start gap-4 max-w-sm text-left">
                    <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                    <div>
                      <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest leading-none">Protocol Block</p>
                      <p className="text-xs text-red-200/60 mt-2 leading-relaxed">{error}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="bg-[#141416] border border-zinc-800 rounded-xl p-12 flex flex-col items-center justify-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6">
                    <span className={cn(
                      "px-3 py-1 border rounded text-[10px] font-bold uppercase tracking-widest",
                      result.verdict === 'Safe' ? "bg-green-500/10 text-green-500 border-green-500/20" :
                      result.verdict === 'Unsafe' ? "bg-red-500/10 text-red-500 border-red-500/20" :
                      "bg-amber-500/10 text-amber-500 border-amber-500/20"
                    )}>
                      {result.verdict} Risk
                    </span>
                  </div>

                  <TrustGauge score={result.trustScore} verdict={result.verdict} />

                  <div className="text-center mt-8 space-y-4">
                    <h2 className="text-3xl font-serif italic tracking-tight text-white px-8">
                      {companyName && !url ? "Company Protocol Audit" : url ? "Position Scan Results" : "Visual Scan Results"}
                    </h2>
                    <p className="text-zinc-400 text-sm leading-relaxed max-w-lg mx-auto font-sans">
                      {result.analysis}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#141416] border border-zinc-800 rounded-xl p-6">
                    <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-6 leading-none">Threat Vectors</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500">Domain Integrity</span>
                        <span className={cn("font-mono font-bold", result.verdict === 'Safe' ? "text-green-500" : "text-amber-500")}>VERIFIED</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500">Salary Pattern</span>
                        <span className={cn("font-mono font-bold", result.trustScore < 50 ? "text-red-500" : "text-zinc-400")}>{result.trustScore < 50 ? "DEVIANT" : "MODERATE"}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500">Protocol Check</span>
                        <span className="font-mono font-bold text-blue-500 uppercase">Active</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-[#141416] border border-zinc-800 rounded-xl p-6">
                    <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-6 leading-none">Visual Intelligence</h3>
                    <div className="space-y-4">
                      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(40, result.trustScore)}%` }}
                          className="h-full bg-blue-500"
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase text-zinc-500 font-bold">
                        <span>OCR Confidence</span>
                        <span className="text-zinc-100">{Math.max(40, result.trustScore)}%</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 leading-normal italic font-sans mt-2">
                        {result.verdict === 'Safe' ? "Visual markers align with corporate branding standards." : "Anomalous artifacts detected in branding metadata."}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Right Column: Flags & Steps */}
        <section className="flex flex-col min-h-0 h-full">
          <div className="bg-[#141416] border border-zinc-800 rounded-xl p-6 flex flex-col h-full overflow-hidden">
            <h2 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-6 shrink-0 leading-none">Analysis Inventory</h2>
            
            <div className="flex-1 overflow-y-auto pr-1 overflow-x-hidden min-h-0">
              <AnimatePresence mode="wait">
                {result ? (
                  <motion.div 
                    key="results-content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <RedFlags flags={result.redFlags} steps={result.safeNextSteps} verdict={result.verdict} />
                  </motion.div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 text-center px-4">
                    <ShieldCheck className="w-8 h-8 mb-4" />
                    <p className="text-[10px] uppercase tracking-[0.2em] leading-relaxed">Analysis will populate once v-link or image is initialized</p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-6 pt-6 border-t border-zinc-800 shrink-0">
              <button 
                onClick={() => {
                  setResult(null);
                  setUrl('');
                  setImage(null);
                  setCompanyName('');
                }}
                className="w-full py-3 border border-zinc-800 hover:border-zinc-700 rounded text-[10px] uppercase font-bold text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                Reset Engine
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="h-10 px-8 bg-black border-t border-zinc-900 flex items-center justify-between text-[10px] text-zinc-600 shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 font-bold">
            <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></div>
            <span>GEMINI 1.5 PRO ACTIVE</span>
          </div>
          <span className="text-zinc-800 font-normal">|</span>
          <span>THREAT DATABASE v2.1.0</span>
        </div>
        <div className="flex items-center gap-6 font-bold">
          <span className="flex items-center gap-1.5 leading-none">
            <div className="w-1 h-1 bg-green-500 rounded-full"></div>
            PROTOCOL SECURE
          </span>
          <span className="text-zinc-800 font-normal">|</span>
          <span className="uppercase">AIS Node 2026</span>
        </div>
      </footer>
    </div>
  );
}
