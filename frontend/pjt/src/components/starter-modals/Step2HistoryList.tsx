import React, { useState, useEffect } from 'react';
import { Check, ChevronLeft, FileText, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { type RootState } from '../../redux/store';
import { portfolioService, type PortfolioFile } from '../../api/services/portfolioService';

interface HistoryListProps {
  type: string;
  onBack: () => void;
  onConfirm: (name: string, id: number) => void;
}

export default function Step2HistoryList({ type, onBack, onConfirm }: HistoryListProps) {
  const [histories, setHistories] = useState<PortfolioFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<PortfolioFile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { userId } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const fetchHistories = async () => {
      if (!userId) return;
      
      try {
        setIsLoading(true);
        const apiType = type === '자기소개서' ? 'RESUME' : 'PORTFOLIO';
        const response = await portfolioService.getPortfolios(userId, apiType);
        
        if (response && Array.isArray(response.portfolios)) {
          setHistories(response.portfolios);
        }
      } catch (err) {
        console.error("Failed to fetch histories:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistories();
  }, [userId, type]);

  return (
    <div className="p-10 text-white animate-in fade-in zoom-in duration-300 min-h-[400px]">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors group">
        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">이전 단계</span>
      </button>

      <h3 className="text-2xl font-black mb-8 tracking-tight">기존 {type} 선택</h3>
      
      <div className="flex flex-col gap-3 mb-10 min-h-[200px] max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-gray-500 text-sm">목록을 불러오는 중...</p>
          </div>
        ) : histories.length > 0 ? (
          histories.map((file) => (
            <button 
              key={file.id}
              onClick={() => setSelectedFile(file)}
              className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${
                selectedFile?.id === file.id ? 'bg-blue-500/10 border-blue-500' : 'bg-white/[0.02] border-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-4 truncate">
                <FileText className={`w-5 h-5 flex-shrink-0 ${selectedFile?.id === file.id ? 'text-blue-400' : 'text-gray-600'}`} />
                <div className="flex flex-col items-start truncate">
                  <span className={`text-sm font-bold truncate ${selectedFile?.id === file.id ? 'text-white' : 'text-gray-400'}`}>
                    {file.title}
                  </span>
                  <span className="text-[10px] text-gray-600">
                    {file.createdAt.split('T')[0]}
                  </span>
                </div>
              </div>
              {selectedFile?.id === file.id && <div className="bg-blue-500 rounded-full p-0.5"><Check className="w-4 h-4 text-white" /></div>}
            </button>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center bg-white/[0.01] rounded-2xl border border-dashed border-white/5">
            <p className="text-gray-500 text-sm">등록된 {type}가 없습니다.</p>
          </div>
        )}
      </div>

      <div className="flex gap-4 mt-auto">
        <button onClick={onBack} className="flex-1 py-4 bg-white/5 rounded-2xl font-bold hover:bg-white/10 transition-all">취소</button>
        <button 
          disabled={!selectedFile}
          onClick={() => selectedFile && onConfirm(selectedFile.title, selectedFile.id)}
          className={`flex-1 py-4 rounded-2xl font-black text-lg transition-all ${selectedFile ? 'bg-white text-black hover:scale-[1.02]' : 'bg-white/10 text-gray-600 cursor-not-allowed'}`}
        >
          선택 완료
        </button>
      </div>
    </div>
  );
}
