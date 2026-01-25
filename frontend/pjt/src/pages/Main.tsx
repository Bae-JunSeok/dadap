import React, { useRef } from 'react';
import { motion, useScroll } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Dashboard from '../components/Content/Dashboard';
import FrostedCard from '../components/Content/FrostedCard';
import Footer from '../components/Footer/Footer';

const MarqueeItem = ({ text, onClick }: { text: string; onClick?: () => void }) => (
  <button
    onClick={onClick}
    className="mx-4 text-sm md:text-base font-medium tracking-wide text-white/60 uppercase whitespace-nowrap hover:text-white transition-colors"
  >
    {text}
  </button>
);

const Main: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll({ 
    container: containerRef,
    offset: ["start start", "end end"]
  });

  return (
    <div ref={containerRef} className="bg-black h-screen w-full text-white selection:bg-white/20 overflow-y-scroll snap-y snap-mandatory scroll-smooth relative font-sans scrollbar-hide">
      
      {/* Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-white z-[100] origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      {/* 1. Hero Section */}
      <section className="h-screen w-full snap-start flex flex-col justify-center items-center relative overflow-hidden bg-black px-6">
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start w-full"
          >
            <span className="text-indigo-500 font-bold tracking-[0.3em] text-sm md:text-base mb-6 uppercase">
              차세대 인공지능 면접 솔루션
            </span>
            {/* 반응형 폰트 크기 적용: vw 단위 대신 breakpoint별 고정 크기 사용으로 일관성 확보 */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black tracking-tighter text-white uppercase whitespace-nowrap leading-[1.1] mb-8">
              당신의 가치를<br />
              <span className="text-transparent" style={{ WebkitTextStroke: '1px white' }}>증명하세요</span>
            </h1>
            <div className="flex flex-col md:flex-row md:items-center gap-8 md:gap-24 w-full">
              <p className="text-zinc-500 max-w-lg text-base md:text-lg lg:text-xl leading-relaxed font-bold break-keep">
                    다답(DADAP)은 인공지능 기술을 통해 면접의 새로운 기준을 제시합니다.
                    정밀한 분석 데이터로 당신의 가능성을 현실로 만드세요.
                   </p>
               <motion.div 
                 animate={{ x: [0, 10, 0] }} 
                 transition={{ duration: 2, repeat: Infinity }}
                 className="flex items-center gap-4 text-white font-black tracking-widest uppercase text-xs md:text-sm group cursor-pointer whitespace-nowrap"
                 onClick={() => document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' })}
               >
                 워크스페이스 시작하기 <div className="w-12 h-[1px] bg-white group-hover:w-20 transition-all duration-500" />
               </motion.div>
            </div>
          </motion.div>
        </div>
        
        {/* Abstract Background Element */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-1/3 h-full bg-gradient-to-l from-indigo-500/10 to-transparent blur-3xl pointer-events-none" />

        {/* Inline Marquee (inside Hero, reduced height & size, lower placement) */}
        <div className="absolute left-0 bottom-12 md:bottom-16 w-full z-10 pointer-events-auto">
          <div className="w-full overflow-hidden flex justify-center px-4 md:px-0">
            <div className="w-full max-w-4xl bg-black/30 backdrop-blur-sm rounded-full px-3 py-2">
              <div className="flex items-center animate-infinite-scroll gap-4">
              {(() => {
                // Only map to existing routes. Avoid direct links to modal flows.
                const items = [
                  { text: 'Start Mock Interview', modal: 'DOCS' },
                  { text: 'Interview Reports', route: '/interview/report' },
                  { text: 'Learning Community', route: '/study' },
                  { text: 'Tech Archive', route: '/study/category/all' },
                  { text: 'My AI Log', route: '/mypage/ai-log' },
                ];
                // Quadruple items to prevent gaps on ultra-wide screens
                const repeated = [...items, ...items, ...items, ...items];
                return repeated.map((it, i) => (
                  <MarqueeItem
                    key={`${it.text}-${i}`}
                    text={it.text}
                    onClick={() => {
                      if ((it as any).modal) {
                        window.dispatchEvent(new CustomEvent('openStarterModal', { detail: { modal: (it as any).modal } }));
                      } else if ((it as any).route) {
                        navigate((it as any).route);
                      } else if ((it as any).target) {
                        document.getElementById((it as any).target)?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  />
                ));
              })()}
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 3. Workspace Section */}
      <section id="workspace" className="h-screen w-full snap-start flex flex-col relative bg-black pt-24 px-4 md:px-12 overflow-hidden">
        {/* Simple Pure Black Background */}
        
        <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col h-full">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-between items-end mb-12 border-b border-white/10 pb-6"
          >
            <div>
              <span className="text-zinc-500 font-bold text-xs mb-2 block tracking-widest uppercase">섹션 01</span>
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">
                워크스페이스<span className="text-indigo-500">.</span>
              </h2>
            </div>
            <p className="hidden md:block text-zinc-500 text-sm font-bold max-w-md text-right leading-relaxed break-keep whitespace-nowrap">
               AI 기반 면접 연습과 학습 기록을 관리하는 통합 환경입니다.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex-1 min-h-0 pb-12"
          >
             <Dashboard />
          </motion.div>
        </div>
      </section>

      {/* 4. Archive Section */}
      <section className="h-screen w-full snap-start flex flex-col relative bg-black pt-24 overflow-hidden">
        <div className="w-full h-full flex flex-col">
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-between items-end mb-4 border-b border-white/10 pb-6 px-4 md:px-12 max-w-7xl mx-auto w-full"
          >
            <div>
              <span className="text-zinc-500 font-bold text-xs mb-2 block tracking-widest uppercase">섹션 02</span>
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">
                기술 아카이브<span className="text-rose-500">.</span>
              </h2>
            </div>
            <p className="hidden md:block text-zinc-500 text-sm font-bold max-w-md text-right leading-relaxed break-keep whitespace-nowrap">
               시각화된 지식 창고를 통해 습득한 핵심 개념을 체계적으로 복습하세요.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="flex-1 flex items-center justify-center min-h-0"
          >
             <FrostedCard />
          </motion.div>
        </div>
      </section>

      {/* 5. Footer */}
      <section className="h-auto w-full snap-start flex items-end">
        <Footer />
      </section>

      <style>{`
        @keyframes infinite-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-infinite-scroll {
          animation: infinite-scroll 28s linear infinite;
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Main;