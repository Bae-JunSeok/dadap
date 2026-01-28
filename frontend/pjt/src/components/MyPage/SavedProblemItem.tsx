import React from 'react';
import { motion } from 'framer-motion';
import { Database, Code, Layers, Trash2, ArrowRight, Tag } from 'lucide-react';

export interface SavedProblem {
  id: number;
  category: string;
  subCategory: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  savedDate: string;
  tags: string[];
}

interface SavedProblemItemProps {
  problem: SavedProblem;
  onSolve: (id: number) => void;
  onDelete: (id: number, e: React.MouseEvent) => void;
}

const SavedProblemItem: React.FC<SavedProblemItemProps> = ({ problem, onSolve, onDelete }) => {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'Medium': return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'Hard': return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
      default: return 'text-zinc-400 border-zinc-500/30 bg-zinc-500/10';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative"
    >
      <div className="p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-2xl hover:bg-white/[0.04] transition-all overflow-hidden shadow-2xl shadow-black/20 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50 group-hover:via-indigo-400" />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-6 justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-wider uppercase text-zinc-500 bg-white/5 px-2 py-1 rounded">
                {problem.category === 'CS' && <Database size={10} />}
                {problem.category === 'Frontend' && <Code size={10} />}
                {problem.category === 'Backend' && <Layers size={10} />}
                {problem.category}
                <span className="w-1 h-1 rounded-full bg-zinc-700" />
                {problem.subCategory}
              </div>
              <span className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest border ${getDifficultyColor(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
            </div>

            <h3 className="text-xl md:text-2xl font-bold text-zinc-100 group-hover:text-white transition-colors mb-5 line-clamp-2 leading-tight">
              {problem.title}
            </h3>
            
            <div className="flex flex-wrap gap-2">
              {problem.tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 text-[10px] text-zinc-400 font-bold uppercase tracking-widest border border-white/5">
                  <Tag size={10} /> {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between gap-6 min-w-[160px] md:border-l border-white/5 md:pl-8 pt-6 md:pt-0 border-t md:border-t-0 mt-6 md:mt-0">
            <div className="text-right">
              <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest mb-1">Date Saved</div>
              <div className="text-xs text-zinc-400 font-bold">{problem.savedDate}</div>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={(e) => onDelete(problem.id, e)}
                className="w-12 h-12 rounded-full flex items-center justify-center border border-white/10 bg-white/5 text-zinc-500 hover:text-rose-500 hover:border-rose-500/50 hover:bg-rose-500/10 transition-all"
                title="Remove"
              >
                <Trash2 size={18} />
              </button>
              <button 
                onClick={() => onSolve(problem.id)}
                className="h-12 px-6 rounded-full flex items-center gap-3 border border-indigo-500/30 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-500 hover:text-white hover:border-indigo-500 transition-all text-xs font-black uppercase tracking-widest group/btn shadow-lg shadow-indigo-500/10"
              >
                Solve
                <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SavedProblemItem;
