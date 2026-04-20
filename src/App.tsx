import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileText, X, Wand2, ArrowRight, Loader2, Save, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { extractTextFromFile } from './lib/fileUtils';
import { summarizeNotes, SummaryLength } from './services/geminiService';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [length, setLength] = useState<SummaryLength>('medium');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setSummary(null);
    }
  };

  const clearFile = () => {
    setFile(null);
    setSummary(null);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    try {
      const text = await extractTextFromFile(file);
      if (!text || text.trim().length < 50) {
        throw new Error("The file seems to have too little content to summarize.");
      }
      const result = await summarizeNotes(text, length);
      setSummary(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-white flex flex-col p-6 md:p-12 font-sans relative overflow-hidden">
      {/* Massive Background Typography */}
      <div className="massive-bg-text">
        SUMMRY
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col grow">
        {/* Header Section */}
        <header className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-none italic uppercase">
              NOTES<br/>
              <span className="text-brand-primary">SUMMARIZER</span>
            </h1>
            <p className="mt-4 label-xs">
              AI-Powered Document Distillation / Version 2.0.4
            </p>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:text-right"
          >
            <div className="text-4xl font-light tracking-tighter text-zinc-500">00:42 SECS</div>
            <div className="label-xs !text-zinc-600">Avg Processing Time</div>
          </motion.div>
        </header>

        {/* Main Content Grid */}
        <main className="grid grid-cols-1 md:grid-cols-12 gap-12 grow">
          
          {/* Left Control Column */}
          <section className="md:col-span-4 flex flex-col gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="label-xs mb-4 block">Source File</label>
              {!file ? (
                <label className="border-2 border-dashed border-zinc-700 bg-zinc-900/50 p-10 flex flex-col items-center justify-center text-center group cursor-pointer hover:border-brand-primary transition-all">
                  <div className="w-12 h-12 mb-4 flex items-center justify-center bg-brand-primary text-black">
                    <Upload className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-tight">Drop Document Here</h3>
                  <p className="text-zinc-500 text-[10px] mt-2 font-mono">MAX FILE SIZE 25MB</p>
                  <input type="file" className="hidden" accept=".pdf,.txt" onChange={handleFileChange} />
                </label>
              ) : (
                <div className="bg-zinc-900/80 p-6 border-l-4 border-brand-primary flex items-center gap-4">
                  <div className="p-3 bg-zinc-800 text-brand-primary">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black uppercase truncate italic">{file.name}</p>
                    <p className="text-[10px] text-zinc-500 font-mono">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button onClick={clearFile} className="hover:text-red-500 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </motion.div>

            {/* Summary Length Customizer */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-zinc-900 p-8 border-l-4 border-brand-primary"
            >
              <label className="label-xs mb-8 block">Output Density</label>
              <div className="flex justify-between items-end h-20 gap-3">
                {(['short', 'medium', 'detailed'] as SummaryLength[]).map((l, idx) => {
                  const heights = { short: 'h-4', medium: 'h-10', detailed: 'h-16' };
                  const isActive = length === l;
                  return (
                    <button
                      key={l}
                      onClick={() => setLength(l)}
                      className={cn(
                        "flex-1 transition-all relative group",
                        isActive ? "bg-brand-primary" : "bg-zinc-800 hover:bg-zinc-700",
                        heights[l]
                      )}
                    >
                      <div className={cn(
                        "absolute -top-8 left-0 text-[10px] font-black uppercase w-full text-left transition-colors",
                        isActive ? "text-brand-primary" : "text-zinc-600 group-hover:text-zinc-400"
                      )}>
                        {l === 'medium' ? 'BALANCED' : l}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* CTA Button */}
            <motion.button
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              disabled={!file || loading}
              onClick={handleSubmit}
              className="accent-btn h-20 text-2xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 active:scale-95 group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>Generate Summary</span>
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </motion.button>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 p-4 text-xs font-bold text-red-500 uppercase tracking-widest">
                Error: {error}
              </div>
            )}
          </section>

          {/* Right Output Column */}
          <section className="md:col-span-8 flex flex-col">
            <AnimatePresence mode="wait">
              {summary ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white text-black p-8 md:p-12 flex flex-col brutal-shadow min-h-[400px] grow"
                >
                  <div className="flex justify-between items-start mb-8">
                    <span className="text-[10px] bg-black text-white px-3 py-1 font-black italic uppercase">RESULT_SYNT_V1</span>
                    <span className="label-xs !text-zinc-400 !font-bold truncate max-w-[200px] md:max-w-md">
                      Reading: {file?.name || 'Unknown Document'}
                    </span>
                  </div>

                  <div className="border-t-4 border-black pt-8 mb-12">
                    <h2 className="text-4xl md:text-5xl font-black uppercase italic mb-8 tracking-tighter">Core Synthesized Insights</h2>
                    <div className="markdown-body-white">
                      <ReactMarkdown>{summary}</ReactMarkdown>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap justify-end gap-4 pt-10 border-t border-zinc-100">
                    <button 
                      onClick={copyToClipboard}
                      className="px-6 py-3 border-2 border-black font-black text-xs uppercase hover:bg-black hover:text-white transition-all flex items-center gap-2"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied' : 'Copy to Clipboard'}
                    </button>
                    <button 
                      onClick={clearFile}
                      className="px-6 py-3 border-2 border-black font-black text-xs uppercase hover:bg-brand-primary transition-all"
                    >
                      Start Fresh
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-2 border-zinc-800 bg-zinc-900/30 grow flex flex-col items-center justify-center p-20 text-center italic"
                >
                  <div className="w-24 h-24 border-2 border-zinc-700 rounded-full flex items-center justify-center mb-8 opacity-20">
                    <FileText className="w-10 h-10" />
                  </div>
                  <p className="text-zinc-600 text-xl font-light tracking-widest uppercase">Waiting for input data stream...</p>
                  <p className="text-zinc-700 text-xs mt-4 font-mono">SYSTEM READY // UPLOAD TO COMMENCE</p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </main>

        {/* Footer Decorative */}
        <footer className="mt-16 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono text-zinc-600 uppercase pb-12">
          <div className="flex gap-4">
            <span className="text-brand-primary inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse"></span>
              STATUS: STANDBY
            </span>
            <span>CONNECTION: SECURE</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <span>ENCRYPTION: AES-256</span>
            <span>LATENCY: 12ms</span>
            <span>© 2024 SUM-AI LABS</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

