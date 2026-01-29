import React, { useState } from 'react';
import { FolderUp, ChevronLeft, Loader2, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import { portfolioService } from '../../api/services/portfolioService';

interface UploadFormProps {
  type: string; // Display label (e.g., '자기소개서', '포트폴리오')
  uploadType: 'RESUME' | 'PORTFOLIO'; // API type
  onBack: () => void;
  onConfirm: (name: string, id: number) => void;
}

const Step2UploadForm: React.FC<UploadFormProps> = ({ type, uploadType, onBack, onConfirm }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false); // 분석 중 상태
  const [isDone, setIsDone] = useState(false); // 분석 완료 상태
  const [error, setError] = useState<string | null>(null);

  const { userId } = useSelector((state: RootState) => state.auth);

  const handleStartAnalysis = async () => {
    if (!file || !userId) return;
    
    setIsAnalyzing(true);
    setError(null);
    
    try {
      // 실제 API 호출
      const response = await portfolioService.uploadPortfolio(file, userId, uploadType, file.name);
      
      setIsAnalyzing(false);
      setIsDone(true);
      
      // 완료 메시지를 잠시 보여준 후 다음 단계로 이동
      setTimeout(() => {
        onConfirm(file.name, response.portfolioId);
      }, 1500);
    } catch (err: any) {
      console.error('Portfolio upload failed:', err);
      setIsAnalyzing(false);
      
      const errorMessage = err.response?.data?.message || '분석 중 오류가 발생했습니다. 다시 시도해주세요.';
      
      if (err.response?.status === 400) {
        if (errorMessage.includes('텍스트를 추출할 수 없습니다')) {
          setError('파일에서 텍스트를 추출할 수 없습니다. 스캔 이미지가 아닌 텍스트 기반 PDF를 사용해주세요.');
        } else if (errorMessage.includes('지원하지 않는 파일 형식')) {
          setError('지원하지 않는 파일 형식입니다. PDF, DOCX, TXT 파일만 업로드 가능합니다.');
        } else {
          setError(errorMessage);
        }
      } else {
        setError(errorMessage);
      }
    }
  };

  return (
    <div className="text-white animate-in fade-in zoom-in duration-300 flex flex-col min-h-[300px]">
      {!isAnalyzing && !isDone ? (
        <>
          <div className="px-8 pt-7 pb-2">
            <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group">
              <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium text-sm">이전으로</span>
            </button>
          </div>

          <div className="p-8 pt-4 pb-12 flex flex-col">
            <h3 className="text-2xl font-black mb-6 tracking-tight">{type} 신규 등록</h3>
            
            <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-white/10 rounded-[1.5rem] bg-white/[0.02] hover:bg-white/[0.05] hover:border-blue-500/40 transition-all cursor-pointer mb-5 group">
              <FolderUp className="w-10 h-10 text-gray-600 group-hover:text-blue-400 mb-3 transition-colors" />
              <span className="text-xs text-gray-400 font-medium px-6 text-center break-all">
                {file ? file.name : "클릭하거나 파일을 드래그하여 업로드"}
              </span>
              <input type="file" className="hidden" onChange={(e) => e.target.files && setFile(e.target.files[0])} />
            </label>

            {error && (
              <div className="flex items-center gap-2 text-red-400 bg-red-400/10 p-3.5 rounded-xl mb-5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="text-[11px] font-medium">{error}</p>
              </div>
            )}

            <div className="flex">
              <button 
                disabled={!file}
                onClick={handleStartAnalysis}
                className={`flex-1 py-3.5 rounded-xl font-black text-base transition-all ${file ? 'bg-white text-black hover:scale-[1.01]' : 'bg-white/10 text-gray-600 cursor-not-allowed'}`}
              >
                분석 시작
              </button>
            </div>
          </div>
        </>
      ) : isAnalyzing ? (
        /* --- AI 분석 중 화면 --- */
        <div className="flex flex-col items-center justify-center py-10 animate-in fade-in duration-500">
          <div className="relative mb-8">
            <Loader2 className="w-20 h-20 text-blue-500 animate-spin opacity-20" />
            <Sparkles className="w-10 h-10 text-blue-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <h3 className="text-2xl font-black mb-2 tracking-tight">AI 서류 분석 중</h3>
          <p className="text-gray-400 font-medium animate-pulse">
            면접 질문 생성을 위해 내용을 파악하고 있어요...
          </p>
        </div>
      ) : (
        /* --- 분석 완료 화면 --- */
        <div className="flex flex-col items-center justify-center py-10 animate-in zoom-in duration-500">
          <CheckCircle2 className="w-20 h-20 text-green-400 mb-6" />
          <h3 className="text-2xl font-black mb-2 tracking-tight">분석 완료!</h3>
          <p className="text-gray-400 font-medium">데이터가 성공적으로 등록되었습니다.</p>
        </div>
      )}
    </div>
  );
};

export default Step2UploadForm;