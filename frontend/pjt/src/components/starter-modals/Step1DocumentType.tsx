import React from 'react';
import { FilePlus, History, ArrowRight, ChevronLeft } from 'lucide-react';

interface StepProps {
  title: string;
  onNew: () => void;
  onHistory: () => void;
  onBack: () => void; // [추가됨] 뒤로가기 함수 타입 정의
}

const Step1DocumentType: React.FC<StepProps> = ({ title, onNew, onHistory, onBack }) => {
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
          <h2 className="text-2xl font-black mb-1.5 tracking-tight">{title} 등록</h2>
          <p className="text-gray-400 text-xs font-medium leading-relaxed">면접 준비를 위해 서류를 등록하거나 선택해주세요.</p>
        </div>

        <div className="flex flex-col gap-3.5 mb-2">
          <button onClick={onNew} className="flex items-center justify-between p-5 bg-white/[0.02] border border-white/10 rounded-2xl hover:bg-white/[0.05] hover:border-blue-500/50 transition-all group">
            <div className="flex items-center gap-4 text-left">
              <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
                <FilePlus className="w-6 h-6 text-blue-400" />
              </div>
              <span className="font-bold text-base text-white/90">신규 파일 업로드</span>
            </div>
            <ArrowRight className="w-5 h-5 text-white/10 group-hover:translate-x-1 transition-transform" />
          </button>

          <button onClick={onHistory} className="flex items-center justify-between p-5 bg-white/[0.02] border border-white/10 rounded-2xl hover:bg-white/[0.05] hover:border-purple-500/50 transition-all group">
            <div className="flex items-center gap-4 text-left">
              <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors">
                <History className="w-6 h-6 text-purple-400" />
              </div>
              <span className="font-bold text-base text-white/90">기존 내역에서 선택</span>
            </div>
            <ArrowRight className="w-5 h-5 text-white/10 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step1DocumentType;