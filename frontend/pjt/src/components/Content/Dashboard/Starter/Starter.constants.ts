import type { CardItem } from './Starter.types';

export const STARTER_STYLES = {
  container: "relative flex flex-col items-center text-text-main font-sans overflow-hidden h-auto py-8 bg-transparent", 
  cardWrapper: "relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 w-full max-w-screen-lg mx-auto px-3 md:px-6 py-4 overflow-y-auto md:overflow-visible custom-scrollbar",
  cardBase: `
    group relative flex flex-col items-center justify-center p-8 text-center
    aspect-square rounded-2xl overflow-hidden
    bg-bg-card border border-border-main backdrop-blur-3xl backdrop-saturate-[180%]
    appearance-none outline-none focus:outline-none select-none
    transition-all duration-1000 ease-[cubic-bezier(0.23,1,0.32,1)]
    hover:scale-[1.02]
    hover:rounded-[50%]
    hover:shadow-[0_20px_50px_-20px_rgba(255,255,255,0.3)]
    dark:bg-white/[0.08] dark:border-white/20
    light:bg-black/[0.05] light:border-black/10
  `,
  headlineContainer: "relative z-20 text-center mb-6",
  headlineTitle: "text-3xl md:text-4xl font-black tracking-tight text-text-main mb-3 leading-tight",
  headlineSubtitle: "text-text-sub text-xs md:text-sm font-bold tracking-[0.4em] uppercase opacity-80",
  
  cardTag: "text-[10px] font-bold tracking-[0.3em] uppercase bg-white/5 px-2 py-0.5 rounded-full border border-white/10",
  cardTitle: "text-3xl font-black tracking-tighter text-text-main transition-all duration-500 group-hover:scale-95 group-hover:opacity-0",
  
  cardDescription: "absolute inset-0 flex items-center justify-center text-lg font-medium leading-relaxed max-w-[85%] mx-auto opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 pointer-events-none whitespace-pre-line",
  
  startButtonText: "mt-8 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-text-sub transition-all duration-300",
  
  startButtonIconContainer: "w-10 h-10 rounded-full border border-border-main flex items-center justify-center transition-all duration-500 shadow-xl",
  
  animateFadeInUp: `
    .animate-fade-in-up { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
  `,
};

export const STARTER_CARD_DATA: CardItem[] = [
  { 
    id: 'docs', 
    tag: 'SYSTEM 01', 
    title: '경험 면접', 
    desc: `이력서와 포트폴리오의
    맥락을 분석하여
    질문을 도출합니다.`, 
    bg: 'group-hover:bg-blue-500/15 dark:group-hover:bg-blue-500/30', 
    accent: 'text-blue-500', 
    glow: 'shadow-[inset_0_0_20px_rgba(59,130,246,0.08)]', 
    hoverGlow: 'group-hover:shadow-[inset_0_0_30px_rgba(59,130,246,0.15),0_0_20px_rgba(59,130,246,0.4)] group-hover:border-blue-500/70'
  },
  { 
    id: 'cs', 
    tag: 'SYSTEM 02', 
    title: 'IT 기술 면접', 
    desc: `컴퓨터 과학의
    핵심 원리를
    심층 검증합니다.`, 
    bg: 'group-hover:bg-purple-500/15 dark:group-hover:bg-purple-500/30', 
    accent: 'text-purple-500', 
    glow: 'shadow-[inset_0_0_20px_rgba(168,85,247,0.08)]', 
    hoverGlow: 'group-hover:shadow-[inset_0_0_30px_rgba(168,85,247,0.15),0_0_20px_rgba(168,85,247,0.4)] group-hover:border-purple-500/70'
  },
  { 
    id: 'archive', 
    tag: 'SYSTEM 03', 
    title: '학습 아카이브', 
    desc: `합격에 가까워지는
    전략적 답변 데이터를
    제공합니다.`, 
    bg: 'group-hover:bg-emerald-500/15 dark:group-hover:bg-emerald-500/30', 
    accent: 'text-emerald-500', 
    glow: 'shadow-[inset_0_0_20px_rgba(16,185,129,0.08)]', 
    hoverGlow: 'group-hover:shadow-[inset_0_0_30px_rgba(16,185,129,0.15),0_0_20px_rgba(16,185,129,0.4)] group-hover:border-emerald-500/70'
  }
];
