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
  { id: 'os', name: '운영체제', icon: <Cpu className="w-8 h-8" />, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/30', mainHex: '#60A5FA', darkHex: '#1E40AF', lightHex: '#BFDBFE' }, // blue-400, blue-800, blue-200 (light hex adjusted for better contrast)
  { id: 'network', name: '네트워크', icon: <Globe className="w-8 h-8" />, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/30', mainHex: '#C084FC', darkHex: '#6B21A8', lightHex: '#DDD6FE' }, // purple-400, purple-800, purple-200 (light hex adjusted)
  { id: 'ds', name: '자료구조/알고리즘', icon: <Layers className="w-8 h-8" />, color: 'text-pink-400', bg: 'bg-pink-400/10', border: 'border-pink-400/30', mainHex: '#F472B6', darkHex: '#9D174D', lightHex: '#FBCFE8' }, // pink-400, pink-800, pink-200
  { id: 'db', name: '데이터베이스', icon: <Database className="w-8 h-8" />, color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30', mainHex: '#FACC15', darkHex: '#A16207', lightHex: '#FEF08A' }, // yellow-400, yellow-800, yellow-200
  { id: 'backend', name: '백엔드', icon: <Code2 className="w-8 h-8" />, color: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-400/30', mainHex: '#4ADE80', darkHex: '#166534', lightHex: '#DCFCE7' }, // green-400, green-800, green-200 (light hex adjusted)
  { id: 'frontend', name: '프론트엔드', icon: <Monitor className="w-8 h-8" />, color: 'text-cyan-400', bg: 'bg-cyan-400/10', border: 'border-cyan-400/30', mainHex: '#22D3EE', darkHex: '#0E7490', lightHex: '#CFFAFE' }, // cyan-400, cyan-800, cyan-200 (light hex adjusted)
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
    <div className="p-10 text-white animate-in fade-in zoom-in duration-300 h-full flex flex-col">
      
      {/* 상단 헤더 (뒤로가기) */}
      <div className="flex-shrink-0">
        <button 
            onClick={() => selectedId ? setSelectedId(null) : onBack()} 
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors group"
        >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">{selectedId ? '카테고리 다시 선택' : '이전으로'}</span>
        </button>
      </div>

      {/* 메인 컨텐츠 영역 */}
      <div className="flex-1 flex flex-col h-full">
          
          {!selectedId ? (
            // [STEP 1] 카테고리 선택 화면
            <>
                <div className="mb-8 text-left animate-in slide-in-from-left-2 duration-300">
                    <h2 className="text-3xl font-black mb-2 tracking-tight text-white">기술 카테고리 선택</h2>
                    <p className="text-gray-400 font-medium leading-relaxed">준비하신 면접 영역을 선택해주세요.</p>
                </div>

                <div className="flex-1 overflow-y-auto min-h-0 pr-2 custom-scrollbar mb-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                    <div className="grid grid-cols-2 gap-4">
                        {CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedId(cat.id)}
                            className="relative flex flex-col items-center justify-center p-6 rounded-3xl border bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/[0.05] transition-all duration-300 group min-h-[140px] hover:scale-[1.02]"
                        >
                            <div className={`mb-4 transition-transform group-hover:scale-110 text-gray-400 group-hover:${cat.color}`}>
                                {cat.icon}
                            </div>
                            <span className="font-bold text-base text-gray-300 group-hover:text-white">
                                {cat.name}
                            </span>
                        </button>
                        ))}
                    </div>
                </div>
            </>
          ) : (
            // [STEP 2] 모드 선택 화면
            <div className="flex-1 flex flex-col animate-in slide-in-from-right-2 duration-300">
                <div className="mb-8 text-left">
                    <h2 className="text-3xl font-black mb-2 tracking-tight text-white">면접 모드 선택</h2>
                    <p className="text-gray-400 font-medium leading-relaxed">원하시는 진행 방식을 선택해주세요.</p>
                </div>

                {/* 선택된 카테고리 표시 카드 */}
                {selectedCategoryData && (
                    <div className={`flex items-center justify-between p-5 rounded-2xl border ${selectedCategoryData.bg} ${selectedCategoryData.border} mb-10 animate-in zoom-in duration-300`}>
                        <div className="flex items-center gap-4">
                            <div className={`${selectedCategoryData.color}`}>
                                {selectedCategoryData.icon}
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">선택된 카테고리</p>
                                <h3 className="text-xl font-black text-white mt-1">{selectedCategoryData.name}</h3>
                            </div>
                        </div>
                        <Check className={`w-6 h-6 ${selectedCategoryData.color}`} />
                    </div>
                )}

                {/* 모드 선택 버튼 */}
                <div className="flex-1 grid grid-cols-1 gap-4 content-start animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                    
                    {/* 1. 연습 모드 (파란색 유지) */}
                    <button 
                        onClick={() => handleStart('practice')}
                        className="group relative flex items-center p-6 rounded-3xl border bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/20 transition-all duration-300 hover:scale-[1.02] text-left"
                    >
                        <div className="mr-6 p-4 rounded-full bg-blue-500/20 text-blue-400 group-hover:scale-110 transition-transform">
                            <Sparkles className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-blue-100 mb-2">연습 모드</h3>
                            <ul className="text-sm text-blue-200/70 space-y-1 font-medium">
                                <li>• 실시간 AI 힌트 및 피드백 제공</li>
                                <li>• 시간 제한 없이 자유로운 답변</li>
                            </ul>
                        </div>
                    </button>

                    {/* 2. 실전 모드 (빨간색으로 변경됨!) */}
                    <button 
                        onClick={() => handleStart('real')}
                        className="group relative flex items-center p-6 rounded-3xl border bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-500/30 hover:border-red-500 hover:bg-red-500/20 transition-all duration-300 hover:scale-[1.02] text-left mt-2"
                    >
                        <div className="mr-6 p-4 rounded-full bg-red-500/20 text-red-400 group-hover:scale-110 transition-transform">
                            <Swords className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-red-100 mb-2">실전 모드</h3>
                            <ul className="text-sm text-red-200/70 space-y-1 font-medium">
                                <li>• 힌트 없이 실제 면접 환경 재현</li>
                                <li>• 답변 시간 제한 및 긴장감 조성</li>
                            </ul>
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