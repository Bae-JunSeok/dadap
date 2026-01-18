import React from 'react';

const Starter = () => {
  const handleAction = (task: string) => {
    alert(`${task} 기능을 시작합니다!`);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-screen p-6 bg-[#0B0C10] text-white font-sans overflow-hidden">
      {/* 배경 장식용 빛 (Blur) */}
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      {/* 상단 타이틀 영역 */}
      <div className="relative z-10 mb-16 text-center">
        <h1 className="mb-4 text-5xl font-extrabold tracking-tight md:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
          면접의 정석
        </h1>
        <p className="text-xl font-medium text-gray-400">
          나만의 페이스로 완성하는 취업 준비
        </p>
      </div>

      {/* 카드 리스트 */}
      <div className="relative z-10 grid w-full max-w-6xl grid-cols-1 gap-8 md:grid-cols-3">
        
        {/* 1. 서류 정밀 분석 (Blue Theme) */}
        <button
          onClick={() => handleAction('서류기반 AI 면접')}
          className="group relative flex flex-col items-start justify-between p-8 h-[420px] transition-all duration-500 rounded-[2.5rem] hover:scale-[1.02] hover:-rotate-1 overflow-hidden
                     bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8]
                     shadow-[0_20px_50px_rgba(59,130,246,0.4)]"
        >
          {/* 배경 꾸미기 요소: 유리창 광택 효과 */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors"></div>
          
          <img 
            src="/images/char_docs.png" 
            alt="서류 고양이" 
            className="absolute top-6 right-6 w-64 h-64 object-contain transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-[0_15px_15px_rgba(0,0,0,0.3)] z-10" 
          />
          
          <div className="relative z-20 text-left mt-auto">
            <h2 className="mb-2 text-3xl font-black text-white leading-tight drop-shadow-sm">서류<br/>정밀 분석</h2>
            <p className="text-blue-100 font-medium text-lg">자소서 기반 맞춤 질문 추출</p>
          </div>
        </button>

        {/* 2. 전공 역량 강화 (Yellow/Orange Theme) */}
        <button
          onClick={() => handleAction('CS기반 AI 면접')}
          className="group relative flex flex-col items-start justify-between p-8 h-[420px] transition-all duration-500 rounded-[2.5rem] hover:scale-[1.02] hover:rotate-1 overflow-hidden
                     bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#D97706]
                     shadow-[0_20px_50px_rgba(251,191,36,0.4)]"
        >
          {/* 배경 꾸미기 요소: 빛 산란 효과 */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.2),transparent)] opacity-60"></div>
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-yellow-300/30 rounded-full blur-2xl"></div>

          <img 
            src="/images/char_cs.png" 
            alt="CS 고양이" 
            className="absolute top-6 right-6 w-64 h-64 object-contain transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3 drop-shadow-[0_15px_15px_rgba(0,0,0,0.3)] z-10" 
          />
          
          <div className="relative z-20 text-left mt-auto">
            <h2 className="mb-2 text-3xl font-black leading-tight text-amber-950 drop-shadow-sm">전공<br/>역량 강화</h2>
            <p className="font-semibold text-lg text-amber-900/80">필수 CS 및 기술 면접 대비</p>
          </div>
        </button>

        {/* 3. 합격 아카이브 (Pink Theme) */}
        <button
          onClick={() => handleAction('학습하기')}
          className="group relative flex flex-col items-start justify-between p-8 h-[420px] transition-all duration-500 rounded-[2.5rem] hover:scale-[1.02] hover:-rotate-1 overflow-hidden
                     bg-gradient-to-br from-[#EC4899] via-[#DB2777] to-[#BE185D]
                     shadow-[0_20px_50px_rgba(236,72,153,0.4)]"
        >
          {/* 배경 꾸미기 요소: 부드러운 오로라 효과 */}
          <div className="absolute top-0 right-0 w-full h-full bg-[conic-gradient(from_0deg_at_50%_50%,rgba(255,255,255,0.1),transparent)] group-hover:rotate-180 transition-transform duration-[2000ms]"></div>
          
          <img 
            src="/images/char_study.png" 
            alt="학습 고양이" 
            className="absolute top-6 right-6 w-64 h-64 object-contain transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-[0_15px_15px_rgba(0,0,0,0.3)] z-10" 
          />
          
          <div className="relative z-20 text-left mt-auto">
            <h2 className="mb-2 text-3xl font-black text-white leading-tight drop-shadow-sm">합격<br/>아카이브</h2>
            <p className="text-pink-100 font-medium text-lg">검증된 모범 답안 가이드</p>
          </div>
        </button>

      </div>
    </div>
  );
};

export default Starter;