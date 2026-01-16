
import React from 'react';
import { ICONS } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
  topicName?: string;
  onOpenVoice: () => void;
  onOpenBriefing?: () => void;
  onReset?: () => void;
  showTabs?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, topicName, onOpenVoice, onOpenBriefing, onReset, showTabs = true }) => {
  return (
    <div className="min-h-screen bg-[#020408] text-gray-200 flex flex-col selection:bg-indigo-500/40">
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-15%] left-[-15%] w-[90%] h-[70%] bg-indigo-900/10 rounded-full blur-[180px] animate-orb-glow"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[60%] bg-violet-900/10 rounded-full blur-[150px] animate-orb-glow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header - Cinematic Glass */}
      <header className="sticky top-0 z-40 glass-frosted border-b border-white/5 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onReset && (
            <button 
              onClick={onReset}
              className="p-2 -ml-2 rounded-2xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all active:scale-90 flex items-center gap-2 group border border-white/5"
            >
              <ICONS.Home />
            </button>
          )}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-white font-black tracking-tighter text-base sm:text-xl">
                {topicName || 'TopicPulse'}
              </span>
              {!topicName && <span className="text-indigo-500 text-xs animate-pulse drop-shadow-[0_0_5px_rgba(99,102,241,1)]">●</span>}
            </div>
            {topicName && <span className="text-[8px] text-indigo-400 uppercase tracking-[0.4em] font-black mt-0.5">Vector: Live</span>}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
           <button 
              onClick={onOpenVoice}
              className="p-2.5 rounded-2xl bg-indigo-600/10 hover:bg-indigo-600 transition-all text-indigo-400 hover:text-white border border-indigo-500/20 active:scale-95 flex items-center gap-2 group shadow-xl"
            >
              <ICONS.Mic />
            </button>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 relative z-10 w-full max-w-2xl mx-auto p-4 sm:p-6 transition-all duration-300 ${showTabs ? 'pb-32' : 'pb-10'}`}>
        {children}
      </main>

      {/* Sticky Bottom Bar - Subtle Floating Island */}
      <AnimatePresence>
        {showTabs && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 150 }}
            className="fixed bottom-0 left-0 right-0 h-28 pointer-events-none z-50 flex items-end justify-center pb-6 px-6"
          >
            <div className="pointer-events-auto flex items-center gap-2 p-1.5 glass-frosted rounded-[2rem] border border-white/10 shadow-2xl backdrop-blur-3xl w-full max-w-sm">
              <button 
                onClick={onOpenBriefing}
                className="flex-1 flex items-center justify-center gap-2.5 px-4 py-4 bg-white/5 hover:bg-white/10 rounded-[1.5rem] text-[9px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 border border-white/5"
              >
                <span className="text-sm">🎧</span> Briefing
              </button>
              <button 
                onClick={onOpenVoice}
                className="flex-[1.4] flex items-center justify-center gap-3 px-4 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[1.5rem] text-[9px] font-black uppercase tracking-[0.2em] transition-all shadow-lg pill-shadow active:scale-95"
              >
                <span className="text-sm">💬</span> Ask Atlas AI
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
