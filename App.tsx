
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import ArticleCard from './components/ArticleCard';
import ReaderMode from './components/ReaderMode';
import LiveVoiceInterface from './components/LiveVoiceInterface';
import { ICONS } from './constants';
import { Article, Topic } from './types';
import { expandTopic, fetchTopicFeed } from './services/gemini';
import { AnimatePresence, motion } from 'framer-motion';

const App: React.FC = () => {
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [recentTopics, setRecentTopics] = useState<string[]>(['AI News', 'Quantum Computing', 'EV Markets', 'Space Exploration']);

  const handleSearch = async (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const query = overrideQuery || searchQuery;
    if (!query.trim()) return;

    setIsLoading(true);
    setLoadingStep('Expanding query vectors...');
    try {
      const keywords = await expandTopic(query);
      setLoadingStep('Synthesizing global signals...');
      const feed = await fetchTopicFeed(query, keywords);
      
      const newTopic: Topic = {
        id: `topic-${Date.now()}`,
        name: query,
        keywords,
        lastUpdated: new Date().toISOString(),
        feed
      };

      setActiveTopic(newTopic);
      if (!recentTopics.includes(query)) {
        setRecentTopics(prev => [query, ...prev.slice(0, 5)]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const resetToHome = () => {
    setActiveTopic(null);
    setSearchQuery('');
    setSelectedArticle(null);
  };

  return (
    <>
      <Layout 
        topicName={activeTopic?.name} 
        onOpenVoice={() => setIsVoiceOpen(true)}
        onOpenBriefing={() => setIsVoiceOpen(true)}
        onReset={activeTopic ? resetToHome : undefined}
        showTabs={!isLoading && !selectedArticle && !isVoiceOpen}
      >
        <div className="pt-2 sm:pt-4">
          {!activeTopic && !isLoading ? (
            <div className="space-y-6">
              <section className="text-center pt-8 pb-4">
                <h2 className="text-4xl sm:text-5xl font-display font-black text-white mb-3 tracking-tighter">
                  Strategic Intelligence <span className="text-indigo-500">Pulse</span>
                </h2>
                <p className="text-gray-500 text-sm max-w-[280px] mx-auto font-light leading-relaxed">
                  Real-time vector analysis of global signals and strategic shifts.
                </p>
              </section>
              
              <form onSubmit={handleSearch} className="relative group px-1">
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter intelligence vector..."
                  className="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 pr-14 focus:outline-none focus:border-indigo-500/50 transition-all text-sm font-light placeholder:text-gray-700 shadow-inner"
                />
                <button type="submit" className="absolute right-3 top-2 h-10 w-10 bg-indigo-600 rounded-xl text-white flex items-center justify-center hover:bg-indigo-500 transition-all active:scale-90 shadow-lg">
                  <ICONS.Search />
                </button>
              </form>

              <div className="grid grid-cols-2 gap-3 px-1 pb-4">
                {recentTopics.map(topic => (
                  <button 
                    key={topic}
                    onClick={() => handleSearch(undefined, topic)}
                    className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 hover:bg-white/[0.04] transition-all text-left group"
                  >
                    <span className="text-[8px] font-black uppercase tracking-widest text-white/20 group-hover:text-indigo-400">History Vector</span>
                    <div className="text-xs font-bold text-gray-400 group-hover:text-white mt-1 line-clamp-1">{topic}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-8 text-center">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-[3px] border-indigo-500/10 border-t-indigo-500 animate-spin"></div>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-black uppercase tracking-[0.4em] text-white animate-pulse">{loadingStep}</div>
              </div>
            </div>
          ) : activeTopic && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5 pb-8">
               <div className="flex items-center justify-between mb-6 px-1">
                  <div className="flex flex-col">
                     <h2 className="text-2xl font-black text-white tracking-tighter">{activeTopic.name}</h2>
                     <span className="text-[8px] text-indigo-500 uppercase font-black tracking-[0.4em]">Intelligence Matrix Alpha</span>
                  </div>
                  <button 
                    onClick={() => handleSearch(undefined, activeTopic.name)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all border border-white/5"
                  >
                    <ICONS.Refresh />
                  </button>
               </div>
               {activeTopic.feed.map(article => (
                 <ArticleCard 
                  key={article.id} 
                  article={article} 
                  onClick={() => setSelectedArticle(article)} 
                 />
               ))}
            </motion.div>
          )}
        </div>
      </Layout>

      <AnimatePresence>
        {selectedArticle && (
          <ReaderMode 
            article={selectedArticle} 
            onClose={() => setSelectedArticle(null)}
            onListen={(text) => {
              setSelectedArticle(null);
              setIsVoiceOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isVoiceOpen && (
          <LiveVoiceInterface 
            onClose={() => setIsVoiceOpen(false)}
            topicContext={activeTopic?.name || searchQuery}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default App;
