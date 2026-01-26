import React, { useRef } from 'react';
import { motion, useScroll } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Dashboard from '../components/Content/Dashboard';
import FrostedCard from '../components/Content/FrostedCard';
import Footer from '../components/Footer/Footer';

const MarqueeItem = ({ text, onClick }: { text: string; onClick?: () => void }) => (
  <button
    onClick={onClick}
    className="mx-4 text-sm md:text-base font-black tracking-tighter text-white/60 uppercase whitespace-nowrap hover:text-white transition-colors"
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
        ease: [0.16, 1, 0.3, 1],
        duration: 1.2,
      },
    },
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div ref={containerRef} className="bg-black w-full text-white selection:bg-white/20 overflow-y-scroll snap-y snap-mandatory scroll-smooth relative font-sans scrollbar-hide h-[100dvh]">
      
      {/* Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-white z-[100] origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      {/* 1. Hero Section */}
      <section className="h-[100dvh] w-full snap-start flex flex-col justify-center items-center relative overflow-hidden bg-black px-6">
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col items-start w-full"
          >
            <motion.span variants={itemVariants} className="text-indigo-500 font-bold tracking-[0.3em] text-xs md:text-sm lg:text-base mb-4 md:mb-6 uppercase">
              차세대 인공지능 면접 솔루션
            </motion.span>
            <motion.h1 variants={itemVariants} className="text-[clamp(2.5rem,5vw+1rem,6rem)] md:text-[clamp(4rem,7vw,9rem)] font-black tracking-tighter text-white uppercase whitespace-nowrap leading-[1.1] mb-6 md:mb-8">
              당신의 가치를<br />
              <span className="text-transparent" style={{ WebkitTextStroke: '1px white' }}>증명하세요</span>
            </motion.h1>
            <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center gap-8 md:gap-24 w-full">
              <p className="text-zinc-500 max-w-lg text-sm md:text-base lg:text-lg leading-relaxed font-bold break-keep">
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
            </motion.div>
          </motion.div>
        </div>
        
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-1/3 h-full bg-gradient-to-l from-indigo-500/10 to-transparent blur-3xl pointer-events-none" />

        <div className="absolute left-0 bottom-12 md:bottom-16 w-full z-10 pointer-events-auto">
          <div className="w-full overflow-hidden flex justify-center px-4 md:px-0">
            <div className="w-full max-w-4xl bg-black/30 backdrop-blur-sm rounded-full px-3 py-2">
              <div className="flex items-center animate-infinite-scroll gap-4">
              {(() => {
                const items = [
                  { text: 'Start Mock Interview', modal: 'DOCS' },
                  { text: 'Interview Reports', route: '/interview/report' },
                  { text: 'Learning Community', route: '/study' },
                  { text: 'Tech Archive', route: '/study/category/all' },
                  { text: 'My AI Log', route: '/mypage/ai-log' },
                ];
                const repeated = Array(20).fill(items).flat();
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
      <section id="workspace" className="h-[100dvh] w-full snap-start flex flex-col relative bg-black pt-24 px-4 md:px-12">
        <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col h-full overflow-hidden">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-between items-end mb-6 border-b border-white/10 pb-4 shrink-0"
          >
            <div>
              <h2 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter text-white">
                워크스페이스<span className="text-indigo-500">.</span>
              </h2>
            </div>
            <p className="hidden md:block text-zinc-500 text-sm font-bold max-w-sm text-right">
               AI 기반 면접 연습과 학습 기록을 관리하는 통합 환경입니다.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex-1 min-h-0 pb-8"
          >
             <Dashboard />
          </motion.div>
        </div>
      </section>

      {/* 4. Archive Section */}
      <section className="h-[100dvh] w-full snap-start flex flex-col relative bg-black pt-24">
        <div className="w-full h-full flex flex-col overflow-hidden">
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-between items-end mb-4 border-b border-white/10 pb-4 px-4 md:px-12 max-w-7xl mx-auto w-full shrink-0"
          >
            <div>
              <h2 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter text-white">
                기술 아카이브<span className="text-rose-500">.</span>
              </h2>
            </div>
            <p className="hidden md:block text-zinc-500 text-sm font-bold max-w-sm text-right">
               핵심 개념을 체계적으로 복습하세요.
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

      {/* Footer is now in MainLayout */}
      {/* <section className="h-auto w-full snap-start flex items-end">
        <Footer />
      </section> */}

      <style>{`
        @keyframes infinite-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-infinite-scroll {
          animation: infinite-scroll 30s linear infinite;
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Main;