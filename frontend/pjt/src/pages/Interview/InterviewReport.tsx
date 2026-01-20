import React, { useRef, useState, useEffect } from 'react';
import { Download, ChevronLeft, ChevronRight, PlayCircle, Save, Video, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ★ [수정됨] 경로를 ../ 에서 ../../ 로 변경 (파일 트리 구조 반영)
import Logo from '../../components/Logo';
import MainSlider from '../../components/MainSlider';
import GlobalNavigation from '../../components/GlobalNavigation';

const InterviewReport: React.FC = () => {
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [analysisRange, setAnalysisRange] = useState(85);
  
  const questions = Array.from({ length: 10 }, (_, i) => i + 1);

  useEffect(() => {
    const activeBtn = scrollRef.current?.querySelector(`[data-question="${currentQuestion}"]`);
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [currentQuestion]);

  return (
    <div className="absolute inset-0 z-[50] bg-[#050505] overflow-y-auto font-sans text-zinc-100 scrollbar-hide pb-20">
      
      <div className="relative w-full" style={{ transform: 'translate(0, 0)' }}>
        <MainSlider isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        <GlobalNavigation isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

        <div className="h-24 w-full flex-shrink-0 print:hidden" />

        <div className="max-w-4xl mx-auto my-8 px-4 flex justify-between items-center print:hidden w-full">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/')} 
              className="flex items-center gap-2 text-zinc-500 hover:text-white font-bold transition-all group"
            >
              <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> 메인으로
            </button>
            
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="text-zinc-500 hover:text-white transition-all"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={() => alert("기록 저장 완료")}
              className="group relative flex items-center gap-2 px-6 py-3 rounded-xl font-black text-zinc-300 overflow-hidden transition-all active:scale-95 shadow-lg border-none outline-none"
            >
              <div className="absolute inset-0 bg-white/5 transition-opacity group-hover:opacity-0" />
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_0_20px_rgba(79,70,229,0.4)]" />
              
              <div className="relative z-10 flex items-center gap-2 group-hover:text-white transition-colors">
                <Save className="w-5 h-5 group-hover:scale-110 transition-transform" /> 
                <span>기록에 저장</span>
              </div>
            </button>

            <button 
              onClick={() => window.print()}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-br from-indigo-500/40 via-purple-500/40 to-blue-500/40 backdrop-blur-xl border border-white/20 text-white rounded-xl font-black shadow-[0_0_25px_rgba(99,102,241,0.3)] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)] hover:from-indigo-500/60 hover:to-blue-500/60 transition-all active:scale-95"
            >
              <Download className="w-5 h-5" /> PDF 저장
            </button>
          </div>
        </div>

        <div 
          ref={reportRef}
          className="max-w-4xl mx-auto bg-white shadow-[0_0_80px_rgba(0,0,0,0.9)] rounded-[3rem] p-16 border border-white/5 print:shadow-none print:border-none print:m-0 print:p-8 text-slate-900"
        >
          <div onClick={() => navigate('/')} className="cursor-pointer inline-block mb-8">
            <Logo className="text-slate-900 text-4xl" />
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start border-b-4 border-slate-900 pb-10 mb-12 gap-6">
            <div>
              <h1 className="text-5xl font-black tracking-tighter mb-2 italic text-slate-900 uppercase">Interview Report</h1>
              <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs font-mono">AI Performance Analysis & Feedback</p>
            </div>

            <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-2xl print:hidden shadow-inner">
              <button onClick={() => setCurrentQuestion(prev => Math.max(1, prev - 1))} className="p-1 hover:bg-white rounded-lg text-slate-400 hover:text-slate-900 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div ref={scrollRef} className="flex gap-2 overflow-x-auto max-w-[180px] scroll-smooth scrollbar-hide py-1 px-1">
                {questions.map(q => (
                  <button
                    key={q}
                    data-question={q}
                    onClick={() => setCurrentQuestion(q)}
                    className={`flex-shrink-0 w-10 h-10 rounded-xl font-black text-xs transition-all ${
                      currentQuestion === q ? 'bg-indigo-600 text-white shadow-lg scale-110' : 'text-slate-400 hover:bg-white'
                    }`}
                  >
                    {String(q).padStart(2, '0')}
                  </button>
                ))}
              </div>
              <button onClick={() => setCurrentQuestion(prev => Math.min(questions.length, prev + 1))} className="p-1 hover:bg-white rounded-lg text-slate-400 hover:text-slate-900 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* ... (나머지 리포트 내용은 동일하게 유지) ... */}
          {/* 공간상 생략했지만, 기존에 주신 코드의 나머지 부분을 그대로 두시면 됩니다. */}
          <div className="text-center py-20 text-slate-400">
             <p>리포트 내용이 여기에 표시됩니다.</p>
          </div>

        </div>
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default InterviewReport;