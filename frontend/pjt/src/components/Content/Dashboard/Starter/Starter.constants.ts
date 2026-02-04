import type { CardItem } from './Starter.types';

export const STARTER_STYLES = {
  container: "relative flex flex-col items-center text-text-main font-sans h-auto py-12 bg-transparent", 
  cardWrapper: "relative z-10 flex items-center justify-center w-full max-w-screen-2xl mx-auto py-[100px] px-24 overflow-visible [perspective:1200px] [transform-style:preserve-3d]",
  cardBase: `
    group relative flex flex-col items-center justify-center p-8 text-center
    w-[260px] h-[320px] md:w-[320px] md:h-[380px] rounded-[3rem] overflow-hidden
    appearance-none outline-none focus:outline-none select-none
    transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]
    hover:scale-105 hover:z-30
    light:bg-white light:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)]
    dark:bg-zinc-900/40 dark:backdrop-blur-3xl dark:border dark:border-white/10
    after:absolute after:inset-0 after:rounded-[3rem] after:p-[2px] 
    after:bg-[linear-gradient(110deg,var(--color-hover-overlay-from),var(--color-hover-overlay-via),transparent)] 
    after:bg-[length:200%_100%] hover:after:animate-shimmer
    after:mask-[linear-gradient(#fff_0_0)_content-box,linear-gradient(#fff_0_0)] 
    after:mask-composite-exclude after:opacity-0 hover:after:opacity-100 after:transition-opacity after:duration-300
    tracking-tight
  `,
  startIndicator: "mt-6 px-8 py-2.5 rounded-full text-[11px] font-black tracking-[0.2em] transition-all duration-300 group-hover:bg-white/20",
  gridPattern: "absolute inset-0 opacity-[0.05] pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black,transparent)]",
  innerGlow: "absolute inset-0 rounded-[3rem] pointer-events-none opacity-20 group-hover:opacity-100 transition-opacity duration-700 [box-shadow:inset_0_20px_60px_-10px_var(--glow-color)]",
  systemLabel: "hidden",
  headlineContainer: "relative z-20 text-center mb-6",
  headlineTitle: "text-3xl md:text-4xl font-black tracking-tight text-text-main mb-3 leading-tight",
  headlineSubtitle: "text-text-sub text-xs md:text-sm font-bold tracking-[0.4em] uppercase opacity-80",
  
  cardTag: "text-[10px] font-bold tracking-[0.3em] uppercase bg-white/5 px-2 py-0.5 rounded-full border border-white/10",
  cardTitle: "text-3xl font-black tracking-tight text-text-main transition-all duration-500",
  
  cardDescription: "absolute inset-0 flex items-center justify-center text-base font-medium leading-relaxed max-w-[85%] mx-auto opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 pointer-events-none whitespace-pre-line tracking-tight",
  
  startButtonText: "mt-8 flex items-center gap-3 text-xs font-bold tracking-[0.4em] text-text-sub transition-all duration-300",
  
  startButtonIconContainer: "w-10 h-10 rounded-full border border-border-main flex items-center justify-center transition-all duration-500 shadow-xl",
  
  floatingAnimation: `
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    .animate-float {
      animation: float 3.5s ease-in-out infinite;
    }
    .animate-shimmer {
      animation: shimmer 3s infinite linear;
    }
  `,
};

export const STARTER_CARD_DATA: CardItem[] = [
  { 
    id: 'docs', 
    tag: 'SYSTEM 01', 
    title: '경험 면접', 
    desc: `자기소개서와 포트폴리오
    맥락 분석과 디테일한 질문`, 
    bg: 'group-hover:bg-blue-500/15 dark:group-hover:bg-blue-500/30', 
    accent: 'text-blue-500', 
    glow: 'shadow-[inset_0_0_20px_rgba(59,130,246,0.08)]', 
    hoverGlow: 'group-hover:shadow-[inset_0_0_30px_rgba(59,130,246,0.15),0_0_20px_rgba(59,130,246,0.4)] group-hover:border-blue-500/70',
  },
  { 
    id: 'cs', 
    tag: 'SYSTEM 02', 
    title: 'IT 기술 면접', 
    desc: `CS 핵심 이론
    심층 검증`, 
    bg: 'group-hover:bg-purple-500/15 dark:group-hover:bg-purple-500/30', 
    accent: 'text-purple-500', 
    glow: 'shadow-[inset_0_0_20px_rgba(168,85,247,0.08)]', 
    hoverGlow: 'group-hover:shadow-[inset_0_0_30px_rgba(168,85,247,0.15),0_0_20px_rgba(168,85,247,0.4)] group-hover:border-purple-500/70',
  },
  { 
    id: 'p2p', 
    tag: 'SYSTEM 03', 
    title: 'P2P 스터디룸', 
    desc: `다른 사용자와의
    면접 스터디 플랫폼`, 
    bg: 'group-hover:bg-orange-500/15 dark:group-hover:bg-orange-500/30', 
    accent: 'text-orange-500', 
    glow: 'shadow-[inset_0_0_20px_rgba(249,115,22,0.08)]', 
    hoverGlow: 'group-hover:shadow-[inset_0_0_30px_rgba(249,115,22,0.15),0_0_20px_rgba(249,115,22,0.4)] group-hover:border-orange-500/70',
  },
  { 
    id: 'archive', 
    tag: 'SYSTEM 04', 
    title: '학습 아카이브', 
    desc: `합격에 가까워지는
    전략적 답변 데이터`, 
    bg: 'group-hover:bg-emerald-500/15 dark:group-hover:bg-emerald-500/30', 
    accent: 'text-emerald-500', 
    glow: 'shadow-[inset_0_0_20px_rgba(16,185,129,0.08)]', 
    hoverGlow: 'group-hover:shadow-[inset_0_0_30px_rgba(16,185,129,0.15),0_0_20px_rgba(16,185,129,0.4)] group-hover:border-emerald-500/70',
  },
];
