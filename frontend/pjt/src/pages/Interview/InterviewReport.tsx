import React, { useRef, useState, useEffect } from 'react';
import { Download, ChevronLeft, ChevronRight, PlayCircle, Save, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';

// Redux 연결
import { useSelector } from 'react-redux';
import { selectInterviewState } from '../../redux/slices/interviewSlice';
// RootState 타입을 가져오기 위해 import (경로가 다를 경우 본인 프로젝트에 맞게 수정해주세요)
import type { RootState } from '../../redux/store';

import Logo from '../../components/Header/Logo';
import SaveReportModal from '../../components/Interview/SaveReportModal';

const InterviewReport: React.FC = () => {
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. Redux에서 데이터 가져오기
  const { questions, answers, analysisResult } = useSelector(selectInterviewState);
  const user = useSelector((state: RootState) => state.auth.user); // 로그인한 사용자 정보

  // 2. State 설정
  const [showTooltip, setShowTooltip] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [analysisRange, setAnalysisRange] = useState(85);

  // 질문 목록 생성
  const questionCount = questions.length > 0 ? questions.length : 1;
  const questionList = Array.from({ length: questionCount }, (_, i) => i + 1);

  // ★ [핵심 수정] 현재 보여줄 데이터 추출
  // questions 배열의 요소가 이제 객체이므로, .text 속성을 명시적으로 가져와야 합니다.
  const currentQuestionItem = questions[currentQuestion - 1];
  // 객체가 있으면 text를, 없으면(혹은 문자열이면) 그대로 처리
  const currentQuestionText = currentQuestionItem 
    ? (typeof currentQuestionItem === 'object' ? currentQuestionItem.text : currentQuestionItem)
    : "질문 데이터가 없습니다.";
    
  const currentAnswerData = answers.find(a => a.questionId === (currentQuestion - 1));
  const currentAnswerText = currentAnswerData?.content || "답변 내용이 없습니다.";
  
  // 날짜 포맷팅
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  // 분석 데이터가 없을 경우를 대비한 기본값
  const result = analysisResult || {
    overallScore: 0,
    eyeContactScore: 0,
    voiceStabilityScore: 0,
    logicScore: 0,
    expressionScore: 0,
    strengths: "분석 결과가 없습니다.",
    improvements: "분석 결과가 없습니다."
  };

  const handleDownloadPDF = useReactToPrint({
    contentRef: reportRef,
    documentTitle: `Interview_Report_${user?.name || 'User'}_${today}`,
  });

  const handleFinalSave = (title: string) => {
    console.log("Saving report:", { title, user, analysisResult });
    alert(`"${title}" 리포트가 저장되었습니다.`);
    setIsSaveModalOpen(false);
  };

  useEffect(() => {
    const activeBtn = scrollRef.current?.querySelector(`[data-question="${currentQuestion}"]`);
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [currentQuestion]);

  return (
    <div className="absolute inset-0 z-[50] bg-[#050505] overflow-y-auto font-sans text-zinc-100 scrollbar-hide pb-20">
      <div className="relative w-full">
        <div className="h-24 w-full flex-shrink-0 print:hidden" />

        {/* 상단 버튼 영역 */}
        <div className="max-w-4xl mx-auto my-8 px-4 flex justify-between items-center print:hidden w-full">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/')} 
              className="flex items-center gap-2 text-zinc-500 hover:text-white font-bold transition-all group"
            >
              <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> 메인으로
            </button>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setIsSaveModalOpen(true)}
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
              onClick={() => handleDownloadPDF()}            
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-br from-indigo-500/40 via-purple-500/40 to-blue-500/40 backdrop-blur-xl border border-white/20 text-white rounded-xl font-black shadow-[0_0_25px_rgba(99,102,241,0.3)] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)] transition-all active:scale-95"
              >
              <Download className="w-5 h-5" /> PDF 저장
            </button>
          </div>
        </div>

        {/* 리포트 본문 */}
        <div 
          ref={reportRef}
          className="print-root max-w-4xl mx-auto bg-white shadow-[0_0_80px_rgba(0,0,0,0.9)] rounded-[3rem] p-16 border border-white/5 print:shadow-none print:border-none print:m-0 print:p-8 text-slate-900"
        >
          <div className="cursor-pointer inline-block mb-8">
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
                {questionList.map(q => (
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
              <button onClick={() => setCurrentQuestion(prev => Math.min(questionCount, prev + 1))} className="p-1 hover:bg-white rounded-lg text-slate-400 hover:text-slate-900 transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-16">
            <div className="col-span-1">
              <div className="flex flex-col items-center">
                {/* 비디오 영역 */}
                <div className="w-full relative aspect-square bg-black rounded-[2.5rem] overflow-hidden group shadow-2xl mb-4">
                  {currentAnswerData?.videoUrl ? (
                    <video className="w-full h-full object-cover" controls>
                      <source src={currentAnswerData.videoUrl} type="video/mp4" />
                    </video>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-500">
                      <PlayCircle className="w-16 h-16 mb-2 opacity-50" />
                      <span className="text-xs font-bold">영상 없음</span>
                    </div>
                  )}
                </div>

                <div className="relative w-full print:hidden">
                  <button 
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    onClick={() => alert("영상 다운로드 기능 준비중")}
                    disabled={!currentAnswerData?.videoUrl}
                    className="w-full py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl font-black text-[11px] flex items-center justify-center gap-2 border border-white/5 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all shadow-lg overflow-hidden group/btn disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Video className="w-4 h-4 group-hover/btn:animate-bounce" /> 인터뷰 영상 PC 저장
                  </button>
                  {showTooltip && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 p-4 bg-slate-800/95 backdrop-blur-md text-white text-[10px] leading-relaxed rounded-xl shadow-2xl z-20 animate-in fade-in zoom-in-95 origin-bottom border border-white/10 text-center">
                      보안을 위해 영상은 서버에 저장되지 않습니다.
                    </div>
                  )}
                </div>

                <div className="mt-8 text-center">
                  <h2 className="text-3xl font-black italic text-slate-900">
                    {user?.name || '게스트'} <span className="text-sm not-italic text-slate-400 font-bold">님</span>
                  </h2>
                  <p className="text-[10px] font-black text-slate-300 mt-2 tracking-widest uppercase font-mono italic">
                    {today}
                  </p>
                </div>
              </div>

              <div className="mt-10 p-3 bg-slate-50 rounded-[2.5rem] border border-slate-100 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 font-mono">Overall Score</p>
                <p className="text-6xl font-black text-indigo-600 tracking-tighter">
                  {result.overallScore}
                  <span className="text-xl text-indigo-300 ml-1 italic font-light">/100</span>
                </p>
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
                    <p className="text-sm font-bold leading-relaxed text-slate-600 italic">
                      문항 {currentQuestion}번: {currentQuestionText}
                    </p>
                  </div>
                  <div className="flex-1 p-5 bg-indigo-50 rounded-2xl border border-indigo-100">
                    <p className="text-[10px] font-black text-indigo-400 mb-2 uppercase tracking-widest font-mono">Status</p>
                    <p className="text-sm font-black text-indigo-900 tracking-tight italic font-mono uppercase">
                      {currentAnswerData ? "ANSWERED" : "SKIPPED"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest font-mono text-center">Interview Question</p>
                  <div className="p-8 bg-slate-900 text-white rounded-[2rem] font-bold leading-snug italic shadow-2xl text-xl min-h-[100px] flex items-center justify-center text-center">
                    {/* ★ 수정된 부분: 객체 대신 텍스트 출력 */}
                    "{currentQuestionText}"
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest font-mono text-center">Answer Transcript</p>
                  <div className="p-8 bg-white border border-slate-200 rounded-[2rem] text-sm font-medium leading-relaxed text-slate-500 italic min-h-[100px] flex items-center justify-center text-center">
                    {currentAnswerText}
                  </div>
                </div>
              </section>

              <section className="space-y-8 pt-8 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-x-12 gap-y-8 px-2">
                  {[
                    { label: 'EYE CONTACT', val: result.eyeContactScore },
                    { label: 'VOICE STABILITY', val: result.voiceStabilityScore },
                    { label: 'SENTENCE LOGIC', val: result.logicScore },
                    { label: 'EXPRESSION', val: result.expressionScore },
                  ].map((item, idx) => (
                    <div key={idx} className="space-y-3">
                      <div className="flex justify-between items-center px-1">
                        <p className="text-[11px] font-black text-slate-800 tracking-wider uppercase font-mono">{item.label}</p>
                        <span className="text-[11px] font-black text-indigo-600 italic font-mono tracking-tighter">
                          {item.val >= 80 ? 'Excellent' : item.val >= 60 ? 'Good' : 'Needs Work'}
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-1000 ease-out" 
                          style={{ width: `${item.val}%` }} 
                        />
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
                    <p className="opacity-90 font-bold leading-relaxed">{result.strengths}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-indigo-300 font-black mb-1 uppercase tracking-widest opacity-70">Improvement</p>
                    <p className="opacity-90 font-bold leading-relaxed">{result.improvements}</p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
      <SaveReportModal 
        isOpen={isSaveModalOpen} 
        onClose={() => setIsSaveModalOpen(false)} 
        onSave={handleFinalSave}
      />
    </div>
  );
};

export default InterviewReport;