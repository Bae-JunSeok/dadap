import React, { useRef, useState, useEffect } from 'react';
import { Download, ChevronLeft, ChevronRight, PlayCircle, Save, Video, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// 컴포넌트 임포트
import Logo from '../../components/Logo';
import MainSlider from '../../components/MainSlider';
import GlobalNavigation from '../../components/GlobalNavigation';

const InterviewReport: React.FC = () => {
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // 사이드바 메뉴 열림 상태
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
    // 1. 최상위 레이아웃: text-zinc-100으로 글씨를 밝게 설정하고 overflow-y-auto로 전체 스크롤 관리
    <div className="absolute inset-0 z-[50] bg-[#050505] overflow-y-auto font-sans text-zinc-100 scrollbar-hide pb-20">
      
      {/* 2. 내비게이션 및 슬라이더 격리 컨테이너
          - transform: translate(0,0)은 내부 fixed 요소들이 이 div를 따라가게 만들어 스크롤 시 함께 사라지게 합니다.
          - w-full은 새로고침 시 슬라이더가 반쯤 튀어나오는 좌표 계산 오류를 방지합니다.
      */}
      <div className="relative w-full" style={{ transform: 'translate(0, 0)' }}>
        <MainSlider isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        <GlobalNavigation isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

        {/* [중요] Spacer: GlobalNavigation의 높이만큼 공간을 차지하여 창을 줄였을 때 본문이 겹치지 않게 아래로 밀어냅니다. */}
        <div className="h-24 w-full flex-shrink-0 print:hidden" />

        {/* --- 상단 컨트롤 바 (기존 CSS 및 구조 100% 보존) --- */}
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

        {/* --- 리포트 본문 (기존 CSS 및 구조 100% 보존, 내부 글씨만 다시 text-slate-900 지정) --- */}
        <div 
          ref={reportRef}
          className="max-w-4xl mx-auto bg-white shadow-[0_0_80px_rgba(0,0,0,0.9)] rounded-[3rem] p-16 border border-white/5 print:shadow-none print:border-none print:m-0 print:p-8 text-slate-900"
        >
          {/* 로고 클릭 시 메인 이동 기능 추가 */}
          <div onClick={() => navigate('/')} className="cursor-pointer inline-block mb-8">
            <Logo className="text-slate-900" />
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

          <div className="grid grid-cols-3 gap-16">
            <div className="col-span-1">
              <div className="flex flex-col items-center">
                <div className="w-full relative aspect-[3/4] bg-black rounded-[2.5rem] overflow-hidden group shadow-2xl mb-4">
                  <video className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700">
                    <source src="interview_sample.mp4" type="video/mp4" />
                  </video>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-center">
                    <PlayCircle className="w-16 h-16 text-white/30 group-hover:scale-110 group-hover:text-white transition-all mx-auto" />
                  </div>
                </div>

                <div className="relative w-full print:hidden">
                  <button 
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    onClick={() => alert("영상 다운로드")}
                    className="w-full py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl font-black text-[11px] flex items-center justify-center gap-2 border border-white/5 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all shadow-lg overflow-hidden group/btn"
                  >
                    <Video className="w-4 h-4 group-hover/btn:animate-bounce" /> 인터뷰 영상 PC 저장
                  </button>
                  {showTooltip && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 p-4 bg-slate-800/95 backdrop-blur-md text-white text-[10px] leading-relaxed rounded-xl shadow-2xl z-20 animate-in fade-in zoom-in-95 origin-bottom border border-white/10 text-center">
                      보안을 위해 영상은 서버에 저장되지 않습니다. 소장을 원하시면 지금 다운로드 하세요.
                    </div>
                  )}
                </div>

                <div className="mt-8 text-center">
                  <h2 className="text-3xl font-black italic text-slate-900">최재각 <span className="text-sm not-italic text-slate-400 font-bold">님</span></h2>
                  <p className="text-[10px] font-black text-slate-300 mt-2 tracking-widest uppercase font-mono italic">Jan 20, 2026</p>
                </div>
              </div>

              <div className="mt-10 p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 font-mono">Overall Score</p>
                <p className="text-6xl font-black text-indigo-600 tracking-tighter">99<span className="text-xl text-indigo-300 ml-1 italic font-light">/100</span></p>
              </div>

              <div className="space-y-4 mt-10">
                <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest border-b-2 border-slate-900 pb-2 font-mono">Competency Settings</p>
                <div className="p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 shadow-inner space-y-6">
                  <div className="w-full space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Sensitivity Analysis</span>
                      <span className="text-xs font-black text-indigo-600 font-mono">{analysisRange}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={analysisRange} 
                      onChange={(e) => setAnalysisRange(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                  <div className="w-full h-32 border-2 border-dashed border-slate-200 rounded-full flex items-center justify-center text-[10px] text-slate-300 font-bold uppercase tracking-widest text-center">
                    Radar Chart<br/>Ready
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-2 space-y-12">
              <section className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-1 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest font-mono">Question Intent</p>
                    <p className="text-sm font-bold leading-relaxed text-slate-600 italic">문항 {currentQuestion}번의 분석 결과입니다.</p>
                  </div>
                  <div className="flex-1 p-5 bg-indigo-50 rounded-2xl border border-indigo-100">
                    <p className="text-[10px] font-black text-indigo-400 mb-2 uppercase tracking-widest font-mono">Response Time</p>
                    <p className="text-sm font-black text-indigo-900 tracking-tight italic font-mono uppercase">01:02.45</p>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest font-mono text-center">Interview Question</p>
                  <div className="p-8 bg-slate-900 text-white rounded-[2rem] font-bold leading-snug italic shadow-2xl text-xl min-h-[100px] flex items-center justify-center text-center">
                    "{currentQuestion}번 문항에 대한 AI 질문 내용입니다."
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest font-mono text-center">Answer Transcript</p>
                  <div className="p-8 bg-white border border-slate-200 rounded-[2rem] text-sm font-medium leading-relaxed text-slate-500 italic min-h-[100px] flex items-center justify-center text-center">
                    사용자의 답변 텍스트 분석 영역입니다.
                  </div>
                </div>
              </section>

              <section className="space-y-8 pt-8 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-x-12 gap-y-8 px-2">
                  {[
                    { label: 'EYE CONTACT', val: 'w-[90%]', status: 'Excellent' },
                    { label: 'VOICE STABILITY', val: 'w-[75%]', status: 'Excellent' },
                    { label: 'SENTENCE LOGIC', val: 'w-[85%]', status: 'Excellent' },
                    { label: 'EXPRESSION', val: 'w-[60%]', status: 'Excellent' },
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-3">
                      <div className="flex justify-between items-center px-1">
                        <p className="text-[11px] font-black text-slate-800 tracking-wider uppercase font-mono">{item.label}</p>
                        <span className="text-[11px] font-black text-indigo-600 italic font-mono tracking-tighter">{item.status}</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                        <div className={`${item.val} h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-1000 ease-out`} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="p-10 bg-indigo-900 text-white rounded-[3rem] shadow-2xl relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full" />
                <h4 className="text-xl font-black mb-8 italic underline decoration-indigo-400 underline-offset-8 uppercase">AI Feedback Summary</h4>
                <div className="grid grid-cols-2 gap-10 text-xs leading-relaxed font-medium">
                  <div className="space-y-2">
                    <p className="text-indigo-300 font-black mb-1 uppercase tracking-widest opacity-70">Strengths</p>
                    <p className="opacity-90 font-bold leading-relaxed">답변의 구성이 논리적이며 핵심 역량을 잘 강조했습니다.</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-indigo-300 font-black mb-1 uppercase tracking-widest opacity-70">Improvement</p>
                    <p className="opacity-90 font-bold leading-relaxed">결론을 먼저 말하는 두괄식 구성을 활용하면 더 좋습니다.</p>
                  </div>
                </div>
              </section>
            </div>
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