import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Cpu, 
  Globe, 
  Database, 
  Layers, 
  Code2, 
  Monitor, 
  Check,
  Sparkles, // 연습 모드 아이콘
  Swords,   // 실전 모드 아이콘
  RefreshCcw 
} from 'lucide-react';

interface CategorySelectProps {
  onBack: () => void;
}

// 카테고리 데이터
export const CATEGORIES = [
  { id: 'os', name: '운영체제', icon: <Cpu className="w-8 h-8" />, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/30', hoverIcon: 'group-hover:text-blue-400', hoverBorder: 'hover:border-blue-400/30', hoverBg: 'hover:bg-blue-400/5', mainHex: '#60A5FA', darkHex: '#1E40AF', lightHex: '#BFDBFE' }, 
  { id: 'network', name: '네트워크', icon: <Globe className="w-8 h-8" />, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/30', hoverIcon: 'group-hover:text-purple-400', hoverBorder: 'hover:border-purple-400/30', hoverBg: 'hover:bg-purple-400/5', mainHex: '#C084FC', darkHex: '#6B21A8', lightHex: '#DDD6FE' }, 
  { id: 'ds', name: '자료구조/알고리즘', icon: <Layers className="w-8 h-8" />, color: 'text-pink-400', bg: 'bg-pink-400/10', border: 'border-pink-400/30', hoverIcon: 'group-hover:text-pink-400', hoverBorder: 'hover:border-pink-400/30', hoverBg: 'hover:bg-pink-400/5', mainHex: '#F472B6', darkHex: '#9D174D', lightHex: '#FBCFE8' }, 
  { id: 'db', name: '데이터베이스', icon: <Database className="w-8 h-8" />, color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30', hoverIcon: 'group-hover:text-yellow-400', hoverBorder: 'hover:border-yellow-400/30', hoverBg: 'hover:bg-yellow-400/5', mainHex: '#FACC15', darkHex: '#A16207', lightHex: '#FEF08A' }, 
  { id: 'backend', name: '백엔드', icon: <Code2 className="w-8 h-8" />, color: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-400/30', hoverIcon: 'group-hover:text-green-400', hoverBorder: 'hover:border-green-400/30', hoverBg: 'hover:bg-green-400/5', mainHex: '#4ADE80', darkHex: '#166534', lightHex: '#DCFCE7' }, 
  { id: 'frontend', name: '프론트엔드', icon: <Monitor className="w-8 h-8" />, color: 'text-cyan-400', bg: 'bg-cyan-400/10', border: 'border-cyan-400/30', hoverIcon: 'group-hover:text-cyan-400', hoverBorder: 'hover:border-cyan-400/30', hoverBg: 'hover:bg-cyan-400/5', mainHex: '#22D3EE', darkHex: '#0E7490', lightHex: '#CFFAFE' }, 
];

const CategorySelect: React.FC<CategorySelectProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedCategoryData = CATEGORIES.find(c => c.id === selectedId);

  const handleStart = (mode: 'practice' | 'real') => {
    if (selectedId) {
      navigate('/interview/check', { 
        state: { 
          category: selectedId,
          mode: mode 
        } 
      });
    }
  };

  return (
    <div className="text-white animate-in fade-in zoom-in duration-300 flex flex-col">
      
      {/* 상단 헤더: 장식적 요소를 줄여 상단 공간 확보 */}
      <div className="px-8 pt-7 pb-2">
        <button 
            onClick={() => selectedId ? setSelectedId(null) : onBack()} 
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
        >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm">이전으로</span>
        </button>
      </div>

      {/* 메인 컨텐츠 영역: 패딩 최적화 */}
      <div className="flex-1 flex flex-col px-8 pt-4 pb-10">
          
          {!selectedId ? (
            // [STEP 1] 카테고리 선택 화면
            <>
                <div className="mb-5 text-left animate-in slide-in-from-left-2 duration-300">
                    <h2 className="text-2xl font-black mb-1 tracking-tight text-white">기술 카테고리 선택</h2>
                    <p className="text-gray-400 text-xs font-medium">면접 영역을 선택해주세요.</p>
                </div>

                <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                    {CATEGORIES.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => setSelectedId(cat.id)}
                        className={`relative flex flex-col items-center justify-center p-4 rounded-[1.5rem] border bg-white/[0.02] border-white/5 transition-all duration-300 group min-h-[100px] hover:scale-[1.02] ${cat.hoverBorder} ${cat.hoverBg}`}
                    >
                        <div className={`mb-2 transition-transform group-hover:scale-110 text-gray-400 ${(cat as any).hoverIcon}`}>
                            {React.cloneElement(cat.icon as React.ReactElement, { className: 'w-6 h-6' })}
                        </div>
                        <span className="font-bold text-sm text-gray-300 group-hover:text-white">
                            {cat.name}
                        </span>
                    </button>
                    ))}
                </div>
            </>
          ) : (
            // [STEP 2] 모드 선택 화면
            <div className="flex-1 flex flex-col animate-in slide-in-from-right-2 duration-300">
                <div className="mb-5 text-left">
                    <h2 className="text-2xl font-black mb-1 tracking-tight text-white">면접 모드 선택</h2>
                    <p className="text-gray-400 text-xs font-medium">진행 방식을 선택해주세요.</p>
                </div>

                {/* 선택된 카테고리 표시 카드 (슬림화) */}
                {selectedCategoryData && (
                    <div className={`flex items-center justify-between p-3.5 px-4 rounded-xl border ${selectedCategoryData.bg} ${selectedCategoryData.border} mb-5 animate-in zoom-in duration-300`}>
                        <div className="flex items-center gap-3">
                            <div className={`${selectedCategoryData.color}`}>
                                {React.cloneElement(selectedCategoryData.icon as React.ReactElement, { className: 'w-5 h-5' })}
                            </div>
                            <h3 className="text-base font-black text-white">{selectedCategoryData.name}</h3>
                        </div>
                        <Check className={`w-4 h-4 ${selectedCategoryData.color}`} />
                    </div>
                )}

                {/* 모드 선택 버튼 (슬림화) */}
                <div className="flex-1 grid grid-cols-1 gap-3 content-start animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                    
                    <button 
                        onClick={() => handleStart('practice')}
                        className="group relative flex items-center p-4 px-5 rounded-2xl border bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/20 transition-all duration-300 hover:scale-[1.01] text-left"
                    >
                        <div className="mr-4 p-3 rounded-full bg-blue-500/20 text-blue-400 group-hover:scale-105 transition-transform">
                            <Sparkles className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-blue-100">연습 모드</h3>
                            <p className="text-[12px] text-blue-200/60 font-medium">AI 힌트 및 피드백 제공</p>
                        </div>
                    </button>

                    <button 
                        onClick={() => handleStart('real')}
                        className="group relative flex items-center p-4 px-5 rounded-2xl border bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-500/30 hover:border-red-500 hover:bg-red-500/20 transition-all duration-300 hover:scale-[1.01] text-left"
                    >
                        <div className="mr-4 p-3 rounded-full bg-red-500/20 text-red-400 group-hover:scale-105 transition-transform">
                            <Swords className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-red-100">실전 모드</h3>
                            <p className="text-[12px] text-red-200/60 font-medium">실제와 동일한 무제한 환경</p>
                        </div>
                    </button>
                </div>
            </div>
          )}

      </div>
    </div>
  );
};

export default CategorySelect;