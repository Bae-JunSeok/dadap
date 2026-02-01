// pjt/src/components/Content/FrostedCard/DetailModal.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { CardItem } from './FrostedCard.types';
import { CATEGORY_COLOR_MAP } from './FrostedCard.constants';

interface DetailModalProps {
  selectedItem: CardItem;
  onClose: () => void;
}

const DetailModal: React.FC<DetailModalProps> = ({ selectedItem, onClose }) => {
  const navigate = useNavigate();

  const handleNavigate = () => {
    const targetId = selectedItem.questionId || selectedItem.id;
    // 숫자 ID를 가진 경우 (API 데이터) 상세 페이지로, 아닌 경우 (폴백 데이터) 스터디 목록으로 이동
    if (typeof targetId === 'number' || !isNaN(Number(targetId))) {
      navigate(`/study/post/${targetId}`, {
        state: {
          title: selectedItem.title,
          category: selectedItem.category,
        },
      });
    } else {
      navigate('/study');
    }
    window.scrollTo(0, 0);
  };

  // 'ALL' 카테고리는 스타일이 없으므로 기본값 처리
  const categoryStyle = selectedItem.category !== 'ALL' ? CATEGORY_COLOR_MAP[selectedItem.category] : null;

  return (
    <div 
      className="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative bg-[#111] text-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden transform animate-in zoom-in-95 duration-300 border border-white/10"
        onClick={e => e.stopPropagation()}
      >
        {/* 배경 데코레이션 */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-white/5 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row h-full max-h-[85vh]">
          {/* 왼쪽: 타이틀 및 핵심 정보 */}
          <div className="w-full md:w-2/5 p-8 md:p-12 bg-white/[0.02] border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between relative overflow-hidden">
            {categoryStyle && <div className={`absolute inset-0 opacity-10 ${categoryStyle.bgClass.replace('/10', '/30')}`} />}
            
            <div className="relative z-10">
              {categoryStyle && (
                <span className={`inline-block text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest mb-6 ${categoryStyle.bgClass} ${categoryStyle.colorClass} border ${categoryStyle.borderClass}`}>
                  {categoryStyle.name}
                </span>
              )}
              <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight mb-6">
                {selectedItem.title}
              </h2>
              <div className="w-12 h-1 bg-white/20 rounded-full" />
            </div>

            <div className="relative z-10 mt-12 md:mt-0 space-y-4 text-xs font-mono text-white/40">
               <p>DOC-ID: {String(selectedItem.id).toUpperCase()}</p>
               <p>ACCESS: LEVEL-3</p>
               <p>DATE: 2026.01.21</p>
            </div>
          </div>

          {/* 오른쪽: 상세 내용 및 액션 */}
          <div className="w-full md:w-3/5 p-8 md:p-12 flex flex-col">
            <div className="flex justify-end mb-4">
              <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                <svg className="w-6 h-6 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
              <p className="text-lg md:text-xl font-medium leading-relaxed text-zinc-300">
                {selectedItem.desc}
              </p>
              <p className="mt-6 text-base text-zinc-500 leading-relaxed">
                이 문서는 CS 지식 아카이브의 일부입니다. 전체 내용을 확인하고 학습 기록에 반영하려면 아래 버튼을 클릭하여 상세 페이지로 이동하세요.
              </p>
            </div>

            <div className="mt-8 pt-8 border-t border-white/10 flex justify-end">
              <button
                onClick={handleNavigate}
                className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                학습 하러 가기
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailModal;
