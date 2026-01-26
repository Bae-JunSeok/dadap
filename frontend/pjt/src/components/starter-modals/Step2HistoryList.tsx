import React, { useState } from 'react';
import { Check, ChevronLeft, FileText } from 'lucide-react';

interface HistoryListProps {
  type: string;
  onBack: () => void;
  onConfirm: (name: string) => void;
}

const Step2HistoryList: React.FC<HistoryListProps> = ({ type, onBack, onConfirm }) => {
  const histories = [`2025_하반기_${type}.pdf`, `이전_면접_제출본.pdf`, `최종_수정_${type}_v2.pdf` ];
  const [selected, setSelected] = useState('');

  return (
    <div className="p-10 text-white animate-in fade-in zoom-in duration-300">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors group">
        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">이전 단계</span>
      </button>

      <h3 className="text-2xl font-black mb-8 tracking-tight">기존 {type} 선택</h3>
      
      <div className="flex flex-col gap-3 mb-10 max-h-[240px] overflow-y-auto pr-2 custom-scrollbar">
        {histories.map((item) => (
          <button 
            key={item}
            onClick={() => setSelected(item)}
            className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${
              selected === item ? 'bg-blue-500/10 border-blue-500' : 'bg-white/[0.02] border-white/5 hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-4 truncate">
              <FileText className={`w-5 h-5 ${selected === item ? 'text-blue-400' : 'text-gray-600'}`} />
              <span className={`text-sm font-medium truncate ${selected === item ? 'text-white' : 'text-gray-400'}`}>{item}</span>
            </div>
            {selected === item && <div className="bg-blue-500 rounded-full p-0.5"><Check className="w-4 h-4 text-white" /></div>}
          </button>
        ))}
      </div>

      <div className="flex gap-4">
        <button onClick={onBack} className="flex-1 py-4 bg-white/5 rounded-2xl font-bold hover:bg-white/10 transition-all">취소</button>
        <button 
          disabled={!selected}
          onClick={() => onConfirm(selected)}
          className={`flex-1 py-4 rounded-2xl font-black text-lg transition-all ${selected ? 'bg-white text-black hover:scale-[1.02]' : 'bg-white/10 text-gray-600 cursor-not-allowed'}`}
        >
          선택 완료
        </button>
      </div>
    </div>
  );
};

export default Step2HistoryList;