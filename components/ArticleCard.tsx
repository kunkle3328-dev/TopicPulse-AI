
import React from 'react';
import { motion } from 'framer-motion';
import { Article } from '../types';

interface ArticleCardProps {
  article: Article;
  onClick: () => void;
}

const ArticleCard: React.FC<ArticleCardProps> = ({ article, onClick }) => {
  const importanceStyles = {
    low: { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/20' },
    medium: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20' },
    high: { bg: 'bg-violet-500/10', text: 'text-violet-300', border: 'border-violet-500/30' }
  };

  const style = importanceStyles[article.importance];

  return (
    <motion.div 
      onClick={onClick}
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -2, border: 'rgba(255,255,255,0.2) 1px solid' }}
      whileTap={{ scale: 0.98 }}
      className={`group relative glass-card p-5 sm:p-6 rounded-[1.75rem] mb-3 cursor-pointer overflow-hidden border border-white/5 transition-all duration-300`}
    >
      <div className="flex justify-between items-start mb-3 relative z-10">
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-[0.2em] font-black text-white/30 mb-0.5">{article.source}</span>
          <span className="text-[8px] text-white/10 font-bold uppercase tracking-widest">Strategy Vector: Active</span>
        </div>
        <span className={`text-[8px] px-2.5 py-1 rounded-full font-black uppercase tracking-[0.15em] border ${style.bg} ${style.text} ${style.border}`}>
          {article.importance}
        </span>
      </div>
      
      <h3 className="text-lg font-bold mb-2 group-hover:text-white transition-colors leading-[1.3] pr-4">
        {article.title}
      </h3>
      
      <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed mb-4 group-hover:text-gray-300 transition-colors font-light">
        {article.summary}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-1">
            {[1, 2].map((i) => (
              <div key={i} className={`w-1.5 h-1.5 rounded-full ${style.bg} border border-black`} />
            ))}
          </div>
          <span className="text-[8px] text-gray-600 font-bold uppercase tracking-[0.2em] italic">Synthesized Signal</span>
        </div>
        <div className="text-indigo-500 opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </div>
      </div>
    </motion.div>
  );
};

export default ArticleCard;
