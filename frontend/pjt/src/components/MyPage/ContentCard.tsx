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
    className={`card-standard group relative w-full text-left p-10 transition-all overflow-hidden ${color} border-l-0 hover:border-l-[6px] bg-bg-surface hover:bg-bg-surface/80 shadow-lg`}
  >
    <div className="absolute inset-0 bg-gradient-to-r from-white/[0.05] to-transparent pointer-events-none group-hover:from-white/[0.1] transition-all" />
    <div className="relative z-10 flex justify-between items-center">
      <div>
        <h3 className={`font-black italic tracking-tighter uppercase mb-3 transition-colors ${accent} group-hover:text-text-main`}>
          {title}
        </h3>
        <p className="text-text-sub font-medium group-hover:text-text-main transition-colors max-w-lg leading-relaxed">
          {description}
        </p>
      </div>
      <div className="w-14 h-14 rounded-full border border-border-main flex items-center justify-center bg-bg-main/40 group-hover:bg-text-main group-hover:text-bg-main transition-all shadow-xl group-hover:scale-110">
        <ChevronRight size={24} />
      </div>
    </div>
  </button>
);

export default ContentCard;
