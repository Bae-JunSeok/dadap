import React from 'react';

const STYLES = {
  container: "relative flex flex-col items-center justify-center w-full min-h-screen bg-[#050505] text-white font-sans overflow-hidden",
  galaxyPoint: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none",
  cardWrapper: "relative z-10 grid w-full grid-cols-1 md:grid-cols-3 border-y border-white/10",
  // 패딩을 살짝 조절하여 텍스트 배치를 안정화
  cardBase: `
    group relative flex flex-col items-start justify-between p-12 h-[340px] 
    transition-all duration-700 ease-in-out
    border-r border-white/10 last:border-r-0
    hover:bg-white/[0.02] overflow-hidden
  `,
};

const CARD_DATA = [
  {
    id: 'docs',
    tag: 'DOCUMENT BASED',
    title: '경험 면접',
    desc: '준비된 서류 기반 맞춤형 질문',
    color: 'from-blue-600/30',
    charUrl: 'https://github.githubassets.com/assets/illu-copilot-editor-646e576f3032.png',
    accent: 'text-blue-500',
    glow: 'bg-blue-500/20'
  },
  {
    id: 'cs',
    tag: 'TECHNICAL',
    title: 'IT 기술 면접',
    desc: 'CS 기초부터 심화까지 역량 진단',
    color: 'from-purple-600/30',
    charUrl: 'https://github.githubassets.com/assets/illu-ghas-66258418086a.png',
    accent: 'text-purple-500',
    glow: 'bg-purple-600/20'
  },
  {
    id: 'archive',
    tag: 'PRACTICE',
    title: '학습 아카이브',
    desc: '검증된 모범 답안과 합격 가이드',
    color: 'from-pink-600/30',
    charUrl: 'https://github.githubassets.com/assets/illu-projects-6603a1103c8b.png',
    accent: 'text-pink-500',
    glow: 'bg-pink-500/20'
  }
];

const Starter = () => {
  return (
    <section className={STYLES.container}>
      <div className={STYLES.galaxyPoint} />
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      <div className={STYLES.cardWrapper}>
        {CARD_DATA.map((card) => (
          <button key={card.id} className={STYLES.cardBase}>
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 bg-gradient-to-tr ${card.color} via-transparent to-transparent`} />

            {/* 정보 영역: 폰트 크기를 text-3xl~4xl 정도로 최적화 */}
            <div className="relative z-20 w-full text-left">
              <div className="mb-3">
                <span className={`text-[10px] font-bold tracking-[0.3em] uppercase opacity-70 group-hover:opacity-100 transition-opacity ${card.accent}`}>
                  {card.tag}
                </span>
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
                {card.title}
              </h2>
              <p className="mt-3 text-gray-400 text-base font-medium leading-relaxed group-hover:text-gray-200 transition-colors">
                {card.desc}
              </p>
            </div>
            
            {/* 하단 액션: START NOW 유지 및 배치 최적화 */}
            <div className="relative z-20 flex items-center justify-between w-full mt-auto">
              <div className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-white opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
                START NOW
                <div className="flex items-center justify-center w-9 h-9 rounded-full border border-white/20 group-hover:bg-white group-hover:text-black transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className={`absolute -right-12 -bottom-12 w-64 h-64 rounded-full opacity-0 group-hover:opacity-30 transition-opacity duration-1000 blur-[80px] ${card.glow}`} />
          </button>
        ))}
      </div>
    </section>
  );
};

export default Starter;