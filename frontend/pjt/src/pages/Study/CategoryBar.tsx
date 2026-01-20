import React from 'react';
import { useNavigate } from 'react-router-dom';

interface CategoryBarProps {
  activeCategory: string;
}

const CategoryBar: React.FC<CategoryBarProps> = ({ activeCategory }) => {
  const navigate = useNavigate();
  const categories = ['ALL', 'DB', 'CS', 'FE', 'BE', 'NETWORK', 'DATA STR'];

  return (
    <div className="flex items-center gap-2 mb-8 overflow-x-auto scrollbar-hide pb-2">
      {categories.map((cat) => {
        const isSelected = activeCategory.toUpperCase() === cat;
        return (
          <button
            key={cat}
            onClick={() => navigate(`/study/${cat.toLowerCase().replace(' ', '')}`)}
            className={`px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap
              ${isSelected 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                : 'bg-white text-zinc-400 border border-zinc-100 hover:border-indigo-200 hover:text-indigo-400'
              }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
};

export default CategoryBar;