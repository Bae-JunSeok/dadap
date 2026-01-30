import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Zap, Brain, Target, Shield, ArrowRight, User, Sparkles, Award } from 'lucide-react';

const AnimatedSection: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.4, 1, 0.4]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.9, 1, 0.9]);

  return (
    <motion.section
      ref={ref}
      style={{ opacity, scale }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    container: scrollRef,
    offset: ['start start', 'end end'],
  });

  const gradientColor = useTransform(
    scrollYProgress,
    [0, 0.15], // 전체 스크롤의 첫 15% 내에서 애니메이션 실행
    [
      "linear-gradient(90deg, #818cf8, #a78bfa, #f472b6)", // 초기 색상 (indigo -> purple -> rose)
      "linear-gradient(90deg, #f472b6, #a78bfa, #818cf8)"  // 변경될 색상 (rose -> purple -> indigo)
    ]
  );

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 500]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -500]);

  return (
    <div ref={scrollRef} className="relative w-full h-full bg-[#050505] text-white font-sans overflow-y-auto snap-y snap-mandatory scroll-smooth">
      {/* Background Effects */}
      <motion.div
        style={{ y: y1 }}
        className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"
      />
      <motion.div
        style={{ y: y2 }}
        className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-rose-600/10 rounded-full blur-[120px] pointer-events-none"
      />
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      {/* 1. Hero Section */}
      <AnimatedSection className="relative z-10 w-full h-full snap-start flex flex-col justify-center items-center p-6 md:p-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs font-black tracking-widest uppercase mb-6 inline-block backdrop-blur-md">
            The Future of Interview Prep
          </span>
          <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase mb-8 leading-tight">
            Level Up Your <br />
            <motion.span 
              style={{ 
                backgroundImage: gradientColor,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent'
              }}
            >
              Career Skills
            </motion.span>
          </h1>
          <p className="max-w-2xl text-zinc-400 text-lg md:text-xl font-medium leading-relaxed mb-12">
            AI 기반 맞춤형 면접 코칭과 체계적인 CS 학습 아카이브.<br/>
            DADAP과 함께 당신의 잠재력을 증명하고, 꿈꾸던 커리어를 시작하세요.
          </p>
          <div className="flex gap-6 justify-center">
            <button 
              onClick={() => navigate('/signup')}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-black rounded-full transition-all shadow-[0_0_30px_rgba(79,70,229,0.4)] hover:shadow-[0_0_50px_rgba(79,70,229,0.6)] uppercase tracking-widest flex items-center gap-2 group"
            >
              Get Started <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => navigate('/study')}
              className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-black rounded-full transition-all uppercase tracking-widest backdrop-blur-md"
            >
              Explore Archive
            </button>
          </div>
        </motion.div>
      </AnimatedSection>

      {/* 2. Feature Grid */}
      <AnimatedSection className="relative z-10 w-full max-w-7xl mx-auto h-full snap-start flex flex-col justify-center p-6 md:p-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<Brain size={32} className="text-indigo-400" />}
            title="AI Interview Coaching"
            desc="LLM 기반의 맞춤형 질문 생성과 실시간 피드백으로 실전 면접 감각을 극대화합니다."
            delay={0.1}
          />
          <FeatureCard 
            icon={<Target size={32} className="text-rose-400" />}
            title="Personalized Feedback"
            desc="답변의 논리성, 전달력, 비언어적 습관까지 분석한 정밀한 리포트를 제공합니다."
            delay={0.2}
          />
          <FeatureCard 
            icon={<Shield size={32} className="text-emerald-400" />}
            title="CS Knowledge Archive"
            desc="OS, 네트워크, DB 등 핵심 CS 지식을 체계적으로 학습하고 오답 노트로 관리하세요."
            delay={0.3}
          />
        </div>
      </AnimatedSection>

      {/* 3. Detailed Workflow (Bento Grid Style) */}
      <AnimatedSection className="relative z-10 w-full max-w-7xl mx-auto h-full snap-start flex flex-col justify-center p-6 md:p-12">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl md:text-5xl font-black italic tracking-tighter uppercase text-center mb-16"
        >
          Why Choose <span className="text-indigo-500">DADAP</span>?
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-6 h-auto md:h-[600px] w-full">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            className="col-span-1 md:col-span-2 md:row-span-2 bg-white/[0.02] border border-white/10 rounded-3xl p-10 flex flex-col justify-between group hover:bg-white/[0.04] transition-colors relative overflow-hidden"
          >
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-colors" />
             <div>
               <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center mb-8"><Zap size={32} className="text-yellow-400" /></div>
               <h3 className="text-3xl font-black uppercase tracking-tight mb-4">Real-Time Analysis</h3>
               <p className="text-zinc-400 leading-relaxed">면접 진행 중 당신의 표정, 목소리 톤, 시선 처리를 실시간으로 분석합니다. 단순한 답변 내용을 넘어, 면접관에게 전달되는 비언어적 신호까지 캐치하여 완벽한 면접 태도를 코칭합니다.</p>
             </div>
             <div className="mt-8 flex gap-2">{['Eye Contact', 'Voice Tone', 'Facial Exp'].map(tag => (<span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-zinc-300">{tag}</span>))}</div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="col-span-1 md:col-span-2 bg-white/[0.02] border border-white/10 rounded-3xl p-8 flex flex-col justify-center group hover:bg-white/[0.04] transition-colors relative overflow-hidden"
          >
             <div className="absolute bottom-0 left-0 w-40 h-40 bg-rose-500/10 rounded-full blur-[60px] pointer-events-none" />
             <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tight mb-2">Smart Archive</h3>
                  <p className="text-zinc-400 text-sm">내가 틀린 문제, 다시 보고 싶은 질문을 자동으로 아카이빙합니다.</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center"><Brain size={24} className="text-rose-400" /></div>
             </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            className="col-span-1 bg-white/[0.02] border border-white/10 rounded-3xl p-8 flex flex-col justify-end group hover:bg-white/[0.04] transition-colors"
          ><h3 className="text-xl font-black uppercase tracking-tight mb-2 text-emerald-400">Community</h3><p className="text-zinc-500 text-xs font-bold leading-relaxed">함께 성장하는 개발자 커뮤니티.<br/>모의 면접 파트너를 찾으세요.</p></motion.div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
            className="col-span-1 bg-white/[0.02] border border-white/10 rounded-3xl p-8 flex flex-col justify-end group hover:bg-white/[0.04] transition-colors"
          ><h3 className="text-xl font-black uppercase tracking-tight mb-2 text-purple-400">Gamification</h3><p className="text-zinc-500 text-xs font-bold leading-relaxed">스트릭, 뱃지, 랭킹 시스템으로<br/>꾸준한 학습 동기를 부여합니다.</p></motion.div>
        </div>
      </AnimatedSection>

      {/* 4. Transformation Journey Section (New) */}
      <AnimatedSection className="w-full h-full snap-start flex flex-col justify-center items-center p-6 md:p-12 text-center">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl md:text-5xl font-black italic tracking-tighter uppercase text-center mb-4"
        >From <span className="text-rose-400">Anxious</span> to <span className="text-indigo-400">Confident</span></motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="text-zinc-400 mb-16"
        >DADAP과 함께하는 당신의 성장 여정입니다.</motion.p>
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8">
          <JourneyStep
            icon={<User size={40} className="text-rose-500/70" />}
            step="01"
            title="The Challenge"
            description="막막한 면접 준비, 체계 없는 지식, 부족한 실전 경험에 대한 불안감."
            delay={0.2}
          />
          <JourneyStep
            icon={<Sparkles size={40} className="text-yellow-500/70" />}
            step="02"
            title="The DADAP Solution"
            description="AI 코치의 실시간 피드백으로 약점을 보완하고, 핵심 지식 아카이브로 기본기를 다집니다."
            delay={0.3}
          />
          <JourneyStep
            icon={<Award size={40} className="text-indigo-500/70" />}
            step="03"
            title="The Result"
            description="어떤 질문에도 자신감 있는 답변. 논리력과 전문성으로 무장하여 최종 합격의 주인공이 됩니다."
            delay={0.4}
          />
        </div>
      </AnimatedSection>

      {/* 5. CTA Section */}
      <AnimatedSection className="relative w-full h-full snap-start flex flex-col justify-center items-center p-6 md:p-12 text-center overflow-hidden">
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-indigo-600/20 rounded-full blur-[150px] pointer-events-none"
          animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 8, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
        />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10"
        >
          <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase mb-8">Ready to Start?</h2>
          <p className="text-zinc-400 text-lg mb-10 font-medium">지금 바로 DADAP과 함께 완벽한 면접 준비를 시작하세요.</p>
          <motion.button 
            onClick={() => navigate('/signup')}
            whileHover={{ scale: 1.05, boxShadow: "0px 0px 40px rgba(255, 255, 255, 0.2)" }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="px-10 py-5 bg-white text-black text-base font-black rounded-full shadow-2xl shadow-white/10 uppercase tracking-widest"
          >
            Create Free Account
          </motion.button>
        </motion.div>
      </AnimatedSection>

    </div>
  );
};

/* Sub Components */
const FeatureCard = ({ icon, title, desc, delay }: { icon: React.ReactNode, title: string, desc: string, delay: number }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    className="p-8 border border-white/10 rounded-3xl bg-white/[0.02] hover:bg-white/[0.05] transition-all hover:-translate-y-2 group"
  >
    <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center mb-6 group-hover:border-indigo-500/50 transition-colors shadow-lg">{icon}</div>
    <h3 className="text-2xl font-black uppercase tracking-tight mb-4 group-hover:text-indigo-400 transition-colors">{title}</h3>
    <p className="text-zinc-400 leading-relaxed font-medium">{desc}</p>
  </motion.div>
);

const JourneyStep = ({ icon, step, title, description, delay }: { icon: React.ReactNode, step: string, title: string, description: string, delay: number }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
    className="border border-white/10 bg-white/[0.02] rounded-3xl p-8 text-left relative"
  >
    <span className="absolute top-6 right-8 text-5xl font-black text-white/5 italic">{step}</span>
    <div className="mb-4">{icon}</div>
    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
    <p className="text-zinc-400 text-sm leading-relaxed">{description}</p>
  </motion.div>
);

export default AboutPage;