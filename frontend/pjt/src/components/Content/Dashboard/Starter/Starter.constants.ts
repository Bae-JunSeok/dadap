import type { CardItem } from './Starter.types';

export const STARTER_STYLES = {
  container: "relative flex flex-col items-center text-text-main font-sans overflow-hidden h-auto py-8 bg-transparent", 
  cardWrapper: "relative z-10 flex flex-nowrap md:flex-wrap justify-start md:justify-center -space-x-20 md:-space-x-32 w-full max-w-screen-2xl mx-auto px-12 py-24 overflow-x-auto md:overflow-visible hide-scrollbar [perspective:1500px]",
  cardBase: `
    group relative flex flex-col items-center justify-center p-8 text-center
    w-[280px] h-[280px] md:w-[350px] md:h-[350px] rounded-3xl overflow-hidden
    bg-white/[0.03] border border-white/10 backdrop-blur-2xl backdrop-saturate-[180%]
    appearance-none outline-none focus:outline-none select-none
    transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]
    after:absolute after:inset-0 after:rounded-3xl after:border after:border-white/20 after:opacity-0 hover:after:opacity-100 after:transition-opacity
  `,
  systemLabel: "absolute top-4 right-6 text-[8px] font-mono tracking-[0.2em] text-white/30 uppercase",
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
  },
  { 
    id: 'p2p', 
    tag: 'SYSTEM 04', 
    title: '스터디룸', 
    desc: `동료들과 실시간
    면접 연습`, 
    bg: 'group-hover:bg-orange-500/15 dark:group-hover:bg-orange-500/30', 
    accent: 'text-orange-500', 
    glow: 'shadow-[inset_0_0_20px_rgba(249,115,22,0.08)]', 
    hoverGlow: 'group-hover:shadow-[inset_0_0_30px_rgba(249,115,22,0.15),0_0_20px_rgba(249,115,22,0.4)] group-hover:border-orange-500/70'
  }
];
