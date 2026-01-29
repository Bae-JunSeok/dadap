import React from 'react';
import { FileText, Briefcase, ArrowRight, ChevronLeft } from 'lucide-react';

interface StepProps {
  onSelect: (type: 'RESUME' | 'PORTFOLIO') => void;
  onBack: () => void;
}

const Step1SelectDocType: React.FC<StepProps> = ({ onSelect, onBack }) => {
  return (
    <div className="text-white animate-in slide-in-from-right duration-500 flex flex-col">
      
      <div className="px-8 pt-7 pb-2">
        <button 
            onClick={onBack} 
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
        >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm">이전으로</span>
        </button>
      </div>

      <div className="p-8 pt-4 pb-12 flex flex-col">
        <div className="mb-6 text-left">
          <h2 className="text-2xl font-black mb-1.5 tracking-tight">면접 서류 선택</h2>
          <p className="text-gray-400 text-xs font-medium leading-relaxed">경험 면접을 진행할 서류 종류를 하나만 선택해주세요.</p>
        </div>

        <div className="flex flex-col gap-3.5 mb-2">
          <button 
            onClick={() => onSelect('RESUME')} 
            className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.05] hover:border-blue-500/50 transition-all group"
          >
            <div className="flex items-center gap-4 text-left">
              <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
                <FileText className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <span className="font-bold text-base text-white/90 block">자기소개서</span>
                <span className="text-[10px] text-gray-500 font-medium italic">Resume</span>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-white/10 group-hover:translate-x-1 transition-transform" />
          </button>

          <button 
            onClick={() => onSelect('PORTFOLIO')} 
            className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.05] hover:border-purple-500/50 transition-all group"
          >
            <div className="flex items-center gap-4 text-left">
              <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors">
                <Briefcase className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <span className="font-bold text-base text-white/90 block">포트폴리오</span>
                <span className="text-[10px] text-gray-500 font-medium italic">Portfolio</span>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-white/10 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step1SelectDocType;
