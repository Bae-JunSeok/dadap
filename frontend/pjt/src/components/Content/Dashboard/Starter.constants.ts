import type { CardItem } from './Starter.types';

export const STARTER_STYLES = {
  container: "relative flex flex-col items-center text-text-main font-sans overflow-hidden h-full bg-bg-surface", 
  cardWrapper: "relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full max-w-screen-xl mx-auto px-4 md:px-8 py-6 overflow-y-auto md:overflow-visible custom-scrollbar",
  cardBase: `
    group relative flex flex-col items-center justify-center p-10 text-center
    aspect-square rounded-[3rem] overflow-hidden
    bg-white border-2 border-zinc-100
    hover:shadow-2xl hover:shadow-black/10
    appearance-none outline-none focus:outline-none select-none
    transition-[border-radius,border-color,box-shadow] duration-1000 ease-in-out
    hover:rounded-[50%] hover:border-zinc-200
  `,
  headlineContainer: "relative z-20 text-center mb-4",
  headlineTitle: "text-3xl md:text-4xl font-black tracking-tighter text-text-main mb-4 leading-relaxed",
  headlineSubtitle: "text-text-sub text-xs md:text-sm font-bold tracking-[0.5em] uppercase",
  cardTag: "text-sm font-black tracking-[0.5em] uppercase",
  cardTitle: "text-3xl font-black tracking-tighter text-zinc-900 transition-all duration-0 group-hover:opacity-0",
  cardDescription: "absolute inset-0 flex items-center justify-center text-zinc-900 text-lg font-bold leading-snug max-w-[80%] mx-auto opacity-0 group-hover:opacity-100 transition-all duration-0 pointer-events-none whitespace-pre-line",
  startButtonText: "mt-8 flex items-center gap-3 text-sm font-black tracking-[0.3em] text-zinc-400 group-hover:text-zinc-900 transition-all duration-300",
  startButtonIconContainer: "w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center group-hover:bg-zinc-900 group-hover:text-white group-hover:border-zinc-900 transition-all duration-500 shadow-xl",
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
    bg: '', 
    accent: 'text-blue-600', 
    glow: '', 
    hoverGlow: ''
  },
  { 
    id: 'cs', 
    tag: 'SYSTEM 02', 
    title: 'IT 기술 면접', 
    desc: `컴퓨터 과학의
    핵심 원리를
    심층 검증합니다.`, 
    bg: '', 
    accent: 'text-purple-600', 
    glow: '', 
    hoverGlow: ''
  },
  { 
    id: 'archive', 
    tag: 'SYSTEM 03', 
    title: '학습 아카이브', 
    desc: `합격에 가까워지는
    전략적 답변 데이터를
    제공합니다.`, 
    bg: '', 
    accent: 'text-pink-600', 
    glow: '', 
    hoverGlow: ''
  }
];
