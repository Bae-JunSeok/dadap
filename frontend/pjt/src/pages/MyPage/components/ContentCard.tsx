import React from 'react';
import { ChevronRight } from 'lucide-react';

interface ContentCardProps {
  title: string;
  description: string;
  onClick: () => void;
  color: string;
  accent: string;
}

const ContentCard: React.FC<ContentCardProps> = ({ title, description, onClick, color, accent }) => (
  <button 
    onClick={onClick}
    className={`group relative w-full text-left p-10 rounded-[2.5rem] border border-white/10 bg-white/[0.03] backdrop-blur-3xl hover:bg-white/[0.06] transition-all overflow-hidden ${color} border-l-0 hover:border-l-[6px] shadow-[0_10px_30px_-15px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.05)]`}
  >
    <div className="absolute inset-0 bg-gradient-to-r from-white/[0.02] to-transparent pointer-events-none" />
    <div className="relative z-10 flex justify-between items-center">
      <div>
        <h4 className={`text-3xl font-black italic tracking-tighter uppercase mb-3 transition-colors ${accent} group-hover:text-white`}>
          {title}
        </h4>
        <p className="text-base text-zinc-500 font-medium group-hover:text-zinc-300 transition-colors max-w-lg leading-relaxed">
          {description}
        </p>
      </div>
      <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center bg-black/40 group-hover:bg-white group-hover:text-black transition-all shadow-xl group-hover:scale-110">
        <ChevronRight size={24} />
      </div>
    </div>
  </button>
);

export default ContentCard;
