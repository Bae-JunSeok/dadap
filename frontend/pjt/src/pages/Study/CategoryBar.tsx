import React from 'react';
// navigate(페이지 이동) 관련 훅은 제거했습니다.
import { useDispatch, useSelector } from 'react-redux';
import { setCategory, selectCurrentCategory } from '../../redux/slices/studySlice';

const CategoryBar: React.FC = () => {
  const dispatch = useDispatch();
  const activeCategory = useSelector(selectCurrentCategory);

  const categories = ['ALL', 'DB', 'CS', 'FE', 'BE', 'NETWORK', 'DATA STR'];

  const handleCategoryClick = (cat: string) => {
    // 페이지 이동 없이 Redux 상태만 변경 -> 리스트만 즉시 필터링됨
    dispatch(setCategory(cat));
  };

  return (
    <div className="flex items-center gap-2 mb-8 overflow-x-auto scrollbar-hide pb-2 justify-center">
      {categories.map((cat) => {
        // 대소문자 구분 없이 비교
        const isSelected = activeCategory.toUpperCase() === cat;
        
        return (
          <button
            key={cat}
            onClick={() => handleCategoryClick(cat)}
            className={`px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap
              ${isSelected 
                ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.5)] scale-105 border border-indigo-500' 
                : 'bg-white text-zinc-400 border border-zinc-100 hover:border-indigo-200 hover:text-indigo-400 hover:bg-zinc-50'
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