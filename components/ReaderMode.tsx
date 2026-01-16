
import React from 'react';
import { Article } from '../types';
import { ICONS } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface ReaderModeProps {
  article: Article;
  onClose: () => void;
  onListen?: (text: string) => void;
}

const ReaderMode: React.FC<ReaderModeProps> = ({ article, onClose, onListen }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: '100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 220 }}
      className="fixed inset-0 z-[60] bg-[#020408] flex flex-col overflow-hidden"
    >
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[60%] h-[60%] bg-indigo-900/10 rounded-full blur-[140px] animate-orb-glow"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-900/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Futuristic Navigation Header */}
      <header className="glass-frosted p-4 sm:p-5 flex items-center justify-between border-b border-white/10 z-30 shadow-2xl">
        <button 
          onClick={onClose} 
          className="flex items-center gap-2.5 p-2.5 px-5 bg-white/5 hover:bg-white/10 rounded-2xl text-white/70 hover:text-white transition-all active:scale-95 font-black uppercase tracking-[0.15em] text-[10px] border border-white/10 group shadow-lg"
        >
          <div className="group-hover:-translate-x-1 transition-transform">
            <ICONS.ArrowLeft />
          </div>
          Back to Intelligence Feed
        </button>
        
        <div className="flex gap-2">
          <button 
            onClick={() => onListen?.(article.summary)}
            className="flex items-center gap-2 px-6 py-2.5 glass-live rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all active:scale-95 shadow-xl border-indigo-500/30 text-indigo-100"
          >
            <ICONS.Volume /> Listen
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto relative z-10 hide-scrollbar scroll-smooth">
        <div className="max-w-2xl mx-auto px-6 py-12 pb-56 sm:pb-64">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <div className="flex items-center gap-4 text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] mb-8">
              <span className="bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20 shadow-inner">{article.source}</span>
              <span className="text-gray-700">•</span>
              <span className="text-gray-500 font-bold">{new Date(article.publishedAt).toLocaleDateString()}</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-display text-white mb-6 leading-[1.15] tracking-tight">{article.title}</h1>
          </motion.div>

          {/* AI STRATEGIC SUMMARY PANEL */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-frosted p-10 rounded-[3rem] mb-16 border-indigo-500/20 bg-gradient-to-br from-indigo-500/[0.05] to-transparent relative overflow-hidden shadow-2xl group"
          >
            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-indigo-500 via-cyan-400 to-violet-600"></div>
            
            <div className="flex items-center justify-between mb-10">
              <h4 className="text-[10px] uppercase font-black tracking-[0.5em] text-indigo-400 flex items-center gap-3">
                <ICONS.Sparkles />
                Strategic Synthesis
              </h4>
              <div className="text-[9px] px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/30 font-black">ANALYSIS ID: PULSE-{article.id.slice(-4)}</div>
            </div>
            
            <div className="space-y-10">
              <section>
                <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-4">Executive Context</h5>
                <p className="text-white text-xl sm:text-2xl leading-[1.5] font-light selection:bg-indigo-500/50">{article.summary}</p>
              </section>

              <div className="grid sm:grid-cols-2 gap-10">
                <section>
                  <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-4">Market Impact</h5>
                  <p className="text-gray-400 text-sm leading-relaxed italic border-l border-white/10 pl-4">{article.whyItMatters}</p>
                </section>

                <section>
                  <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-4">Vector Guidance</h5>
                  <div className="p-6 rounded-3xl bg-indigo-500/5 border border-indigo-500/10 text-indigo-300 font-medium text-xs leading-relaxed shadow-inner">
                    <span className="text-indigo-500 block mb-1">PROJECTION:</span>
                    {article.whatsNext}
                  </div>
                </section>
              </div>
            </div>
          </motion.div>

          {/* Clean Article Narrative Content */}
          <motion.article 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="prose prose-invert max-w-none mb-24"
          >
            <div className="flex items-center gap-4 mb-16">
               <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
               <div className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10 whitespace-nowrap">Report Narrative</div>
               <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            </div>
            <p className="text-xl text-gray-400 font-light leading-[1.8] mb-12 selection:bg-indigo-500/30">
              {article.content}
            </p>
          </motion.article>

          {/* Persistent Return Action */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="flex flex-col items-center gap-8 py-16 border-t border-white/5 bg-gradient-to-b from-transparent to-indigo-900/5 rounded-b-[4rem]"
          >
            <div className="text-gray-700 text-[10px] font-black uppercase tracking-[0.6em] animate-pulse">End of Analysis</div>
            <button 
              onClick={onClose}
              className="group relative flex items-center gap-4 px-12 py-5 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white font-black uppercase tracking-[0.3em] text-[10px] rounded-full border border-indigo-500/30 transition-all duration-500 hover:scale-110 active:scale-95 shadow-2xl overflow-hidden"
            >
              <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-20 transition-opacity"></div>
              <div className="group-hover:-translate-x-1 transition-transform"><ICONS.ArrowLeft /></div>
              Return to Feed
            </button>
          </motion.div>
        </div>
      </div>

      {/* Floating Bottom AI Interactive Bar */}
      <div className="p-6 pb-10 sm:p-8 glass-frosted border-t border-white/10 mt-auto relative z-30">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
           <div className="relative flex-1 group">
            <input 
              type="text" 
              placeholder="Ask Atlas about this development..."
              className="w-full h-14 sm:h-16 bg-white/5 border border-white/10 rounded-3xl px-8 pr-20 focus:outline-none focus:border-indigo-500/50 transition-all text-sm font-light shadow-inner placeholder:text-gray-700"
            />
            <button className="absolute right-2 top-2 h-10 sm:h-12 w-10 sm:w-12 bg-indigo-600 rounded-2xl text-white flex items-center justify-center hover:bg-indigo-500 transition-all active:scale-90 shadow-lg group-focus-within:pill-shadow">
              <ICONS.Mic />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ReaderMode;
