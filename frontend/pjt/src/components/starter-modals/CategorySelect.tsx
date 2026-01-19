import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Cpu, Globe, Database, Layers, Code2, Monitor, Check } from 'lucide-react';

interface CSCategorySelectProps {
  onBack: () => void;
}

const CATEGORIES = [
  { id: 'os', name: '운영체제', icon: <Cpu className="w-6 h-6" />, color: 'text-blue-400' },
  { id: 'network', name: '네트워크', icon: <Globe className="w-6 h-6" />, color: 'text-purple-400' },
  { id: 'ds', name: '자료구조/알고리즘', icon: <Layers className="w-6 h-6" />, color: 'text-pink-400' },
  { id: 'db', name: '데이터베이스', icon: <Database className="w-6 h-6" />, color: 'text-yellow-400' },
  { id: 'backend', name: '백엔드', icon: <Code2 className="w-6 h-6" />, color: 'text-green-400' },
  { id: 'frontend', name: '프론트엔드', icon: <Monitor className="w-6 h-6" />, color: 'text-cyan-400' },
];

const CSCategorySelect: React.FC<CSCategorySelectProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);

  const handleStart = () => {
    if (selected) {
      // 선택된 카테고리 정보를 가지고 환경 체크 페이지로 이동
      navigate('/interview/check', { state: { category: selected } });
    }
  };

  return (
    <div className="p-10 text-white animate-in fade-in zoom-in duration-300">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors group">
        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">이전으로</span>
      </button>

      <div className="mb-10 text-left">
        <h2 className="text-3xl font-black mb-2 tracking-tight text-white">기술 카테고리 선택</h2>
        <p className="text-gray-400 font-medium leading-relaxed">준비하신 면접 영역을 선택해주세요.</p>
      </div>

      {/* 카테고리 그리드 레이아웃 (2x3) */}
      <div className="grid grid-cols-2 gap-4 mb-10">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelected(cat.id)}
            className={`relative flex flex-col items-center justify-center p-8 rounded-3xl border transition-all duration-300 group ${
              selected === cat.id 
                ? 'bg-white/10 border-white/40 shadow-[0_0_20px_rgba(255,255,255,0.1)]' 
                : 'bg-white/[0.02] border-white/5 hover:border-white/20'
            }`}
          >
            <div className={`mb-4 transition-transform group-hover:scale-110 ${selected === cat.id ? cat.color : 'text-gray-500'}`}>
              {cat.icon}
            </div>
            <span className={`font-bold text-sm ${selected === cat.id ? 'text-white' : 'text-gray-500'}`}>
              {cat.name}
            </span>
            {selected === cat.id && (
              <div className="absolute top-4 right-4 bg-white text-black rounded-full p-0.5">
                <Check className="w-3 h-3" />
              </div>
            )}
          </button>
        ))}
      </div>

      <button
        disabled={!selected}
        onClick={handleStart}
        className={`w-full py-5 rounded-2xl font-black text-xl transition-all ${
          selected 
            ? 'bg-purple-600 text-white shadow-[0_20px_40px_rgba(147,51,234,0.3)] hover:bg-purple-500 hover:scale-[1.02]' 
            : 'bg-white/10 text-gray-600 cursor-not-allowed'
        }`}
      >
        면접 시작하기
      </button>
    </div>
  );
};

export default CSCategorySelect;