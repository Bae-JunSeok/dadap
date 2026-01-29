import React from 'react';
import { FileText, Briefcase, ArrowRight, ChevronLeft } from 'lucide-react';

interface StepProps {
  onSelect: (type: 'RESUME' | 'PORTFOLIO') => void;
  onBack: () => void;
}

const Step1SelectDocType: React.FC<StepProps> = ({ onSelect, onBack }) => {
  return (
    <div className="p-10 text-white animate-in slide-in-from-right duration-500">
      
      <div className="flex-shrink-0">
        <button 
            onClick={onBack} 
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors group"
        >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">이전으로</span>
        </button>
      </div>

      <div className="mb-10 text-left">
        <h2 className="text-3xl font-black mb-2 tracking-tight">면접 서류 선택</h2>
        <p className="text-gray-400 font-medium leading-relaxed">경험 면접을 진행할 서류 종류를 하나만 선택해주세요.</p>
      </div>

      <div className="flex flex-col gap-4 mb-10">
        <button 
          onClick={() => onSelect('RESUME')} 
          className="flex items-center justify-between p-6 bg-white/[0.03] border border-white/10 rounded-2xl hover:bg-white/[0.07] hover:border-blue-500/50 transition-all group"
        >
          <div className="flex items-center gap-5 text-left">
            <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <span className="font-bold text-lg text-white/90 block">자기소개서</span>
              <span className="text-xs text-gray-500 font-medium italic">Resume</span>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-white/20 group-hover:translate-x-1 transition-transform" />
        </button>

        <button 
          onClick={() => onSelect('PORTFOLIO')} 
          className="flex items-center justify-between p-6 bg-white/[0.03] border border-white/10 rounded-2xl hover:bg-white/[0.07] hover:border-purple-500/50 transition-all group"
        >
          <div className="flex items-center gap-5 text-left">
            <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors">
              <Briefcase className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <span className="font-bold text-lg text-white/90 block">포트폴리오</span>
              <span className="text-xs text-gray-500 font-medium italic">Portfolio</span>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-white/20 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

export default Step1SelectDocType;
