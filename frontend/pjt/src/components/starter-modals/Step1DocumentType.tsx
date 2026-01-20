import React from 'react';
import { FilePlus, History, ArrowRight, ChevronLeft } from 'lucide-react';

interface StepProps {
  title: string;
  onNext: () => void;
  onNew: () => void;
  onHistory: () => void;
  onBack: () => void; // [추가됨] 뒤로가기 함수 타입 정의
}

const Step1DocumentType: React.FC<StepProps> = ({ title, onNext, onNew, onHistory, onBack }) => {
  return (
    <div className="p-10 text-white animate-in slide-in-from-right duration-500">
      
      {/* [추가됨] 상단 뒤로가기 버튼 */}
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
        <h2 className="text-3xl font-black mb-2 tracking-tight">{title} 등록</h2>
        <p className="text-gray-400 font-medium leading-relaxed">면접 준비를 위해 서류를 등록하거나 선택해주세요.</p>
      </div>

      <div className="flex flex-col gap-4 mb-10">
        <button onClick={onNew} className="flex items-center justify-between p-6 bg-white/[0.03] border border-white/10 rounded-2xl hover:bg-white/[0.07] hover:border-blue-500/50 transition-all group">
          <div className="flex items-center gap-5 text-left">
            <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
              <FilePlus className="w-6 h-6 text-blue-400" />
            </div>
            <span className="font-bold text-lg text-white/90">신규 파일 업로드</span>
          </div>
          <ArrowRight className="w-5 h-5 text-white/20 group-hover:translate-x-1 transition-transform" />
        </button>

        <button onClick={onHistory} className="flex items-center justify-between p-6 bg-white/[0.03] border border-white/10 rounded-2xl hover:bg-white/[0.07] hover:border-purple-500/50 transition-all group">
          <div className="flex items-center gap-5 text-left">
            <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors">
              <History className="w-6 h-6 text-purple-400" />
            </div>
            <span className="font-bold text-lg text-white/90">기존 내역에서 선택</span>
          </div>
          <ArrowRight className="w-5 h-5 text-white/20 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <button onClick={onNext} className="w-full py-4 text-gray-500 hover:text-white font-bold transition-colors underline underline-offset-8 decoration-gray-700">
        나중에 할게요 (건너뛰기)
      </button>
    </div>
  );
};

export default Step1DocumentType;