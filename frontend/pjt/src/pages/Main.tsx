import React, { useRef } from 'react';
import { motion, useScroll } from 'framer-motion';
import Dashboard from '../components/Content/Dashboard';
import FrostedCard from '../components/Content/FrostedCard';
import Footer from '../components/Footer/Footer';

const MarqueeItem = ({ text }: { text: string }) => (
  <span className="mx-8 text-6xl md:text-8xl font-black tracking-tighter text-transparent uppercase" 
    style={{ WebkitTextStroke: '1px rgba(255,255,255,0.3)' }}>
    {text}
  </span>
);

const Main: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: containerRef });

  return (
    <div ref={containerRef} className="bg-black h-screen w-full text-white selection:bg-white/20 overflow-y-scroll snap-y snap-mandatory scroll-smooth relative">
      
      {/* Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-indigo-500 z-50 origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      {/* 1. Hero Section */}
      <section className="h-screen w-full snap-start flex flex-col justify-center items-center relative overflow-hidden bg-black">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          viewport={{ once: false }}
          className="relative z-10 text-center mix-blend-difference"
        >
          <h1 className="text-[15vw] leading-[0.85] font-black tracking-tighter text-white">
            DADAP
          </h1>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            viewport={{ once: false }}
            className="flex items-center justify-between w-full px-4 mt-8"
          >
             <span className="text-sm md:text-xl font-bold tracking-[0.5em] text-zinc-500 uppercase">
                To Your Success
             </span>
             <span className="text-sm md:text-xl font-bold tracking-[0.5em] text-zinc-500 uppercase">
                AI Solution
             </span>
          </motion.div>
        </motion.div>
        
        {/* Background Grid */}
        <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 text-zinc-500 text-xs tracking-widest uppercase cursor-pointer"
          onClick={() => {
            const nextSection = document.getElementById('workspace-section');
            nextSection?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          Scroll to Explore
        </motion.div>
      </section>

      {/* 2. Marquee Transition */}
      <section className="min-h-[40vh] w-full snap-center flex items-center bg-[#050505] border-y border-white/5 overflow-hidden relative py-20">
        <div className="flex animate-infinite-scroll whitespace-nowrap">
           <MarqueeItem text="Start Interview" />
           <MarqueeItem text="Track Progress" />
           <MarqueeItem text="Archive Knowledge" />
           <MarqueeItem text="Get Feedback" />
           {/* Duplicate */}
           <MarqueeItem text="Start Interview" />
           <MarqueeItem text="Track Progress" />
           <MarqueeItem text="Archive Knowledge" />
           <MarqueeItem text="Get Feedback" />
        </div>
      </section>

      {/* 3. Workspace Section */}
      <section id="workspace-section" className="h-screen w-full snap-start flex flex-col relative bg-black pt-24 px-6 md:px-16 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: false, amount: 0.3 }}
          className="flex justify-between items-end mb-8 border-b border-white/10 pb-4 relative z-20"
        >
          <div>
            <span className="block text-indigo-500 font-bold tracking-widest mb-2">SYSTEM 01</span>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">
              Workspace
            </h2>
          </div>
          <span className="hidden md:block text-zinc-600 font-mono text-sm max-w-xs text-right">
            Manage your interviews and track your study progress in one place.
          </span>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: false, amount: 0.1 }}
          className="flex-1 w-full max-w-[1600px] mx-auto relative z-10 pb-8"
        >
           <Dashboard />
        </motion.div>
      </section>

      {/* 4. Archive Section */}
      <section className="h-screen w-full snap-start flex flex-col relative bg-[#050505] pt-24 px-6 md:px-16 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: false, amount: 0.3 }}
          className="flex justify-between items-end mb-8 border-b border-white/10 pb-4 relative z-20"
        >
          <div>
            <span className="block text-rose-500 font-bold tracking-widest mb-2">SYSTEM 02</span>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">
              Knowledge Base
            </h2>
          </div>
          <span className="hidden md:block text-zinc-600 font-mono text-sm max-w-xs text-right">
            Interactive 3D archive of your learned concepts and wrong answers.
          </span>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: false, amount: 0.1 }}
          className="flex-1 w-full flex items-center justify-center relative z-10"
        >
           <FrostedCard />
        </motion.div>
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
          animation: infinite-scroll 30s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Main;
