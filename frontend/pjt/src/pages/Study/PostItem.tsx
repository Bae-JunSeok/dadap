import React from 'react';
import { MessageCircle, Heart, Bookmark } from 'lucide-react';

const PostItem: React.FC = () => {
  return (
    <div className="p-8 hover:bg-zinc-50/50 transition-colors cursor-pointer group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors mb-2">
            HTML의 개념이란?
          </h3>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-zinc-200 overflow-hidden" />
            <span className="text-sm font-bold text-zinc-600">나무물통</span>
            <span className="text-xs text-zinc-400 font-medium">2026.01.15</span>
          </div>
        </div>
        
        {/* 액션 아이콘들 */}
        <div className="flex items-center gap-4 text-zinc-300">
          <div className="flex items-center gap-1 hover:text-blue-500 transition-colors">
            <MessageCircle size={18} />
            <span className="text-xs font-bold">5</span>
          </div>
          <div className="flex items-center gap-1 hover:text-rose-500 transition-colors">
            <Heart size={18} />
            <span className="text-xs font-bold">12</span>
          </div>
          <Bookmark size={18} className="hover:text-amber-500 transition-colors" />
        </div>
      </div>
    </div>
  );
};

export default PostItem;