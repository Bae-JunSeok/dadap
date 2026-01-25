import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Zap, Brain, Target, Shield, Users, ArrowRight } from 'lucide-react';

const AboutPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative w-full min-h-screen bg-[#050505] text-white font-sans overflow-x-hidden pt-20">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-rose-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      {/* 1. Hero Section */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs font-black tracking-widest uppercase mb-6 inline-block backdrop-blur-md">
            The Future of Interview Prep
          </span>
          <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase mb-8 leading-tight">
            Level Up Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400">Career Skills</span>
          </h1>
          <p className="max-w-2xl text-zinc-400 text-lg md:text-xl font-medium leading-relaxed mb-12">
            AI 기반 맞춤형 면접 코칭과 체계적인 CS 학습 아카이브.<br/>
            DADAP과 함께 당신의 잠재력을 증명하고, 꿈꾸던 커리어를 시작하세요.
          </p>
          <div className="flex gap-6">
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
      </section>

      {/* 2. Feature Grid */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24">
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
      </section>

      {/* 3. Detailed Workflow (Bento Grid Style) */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24">
        <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter uppercase text-center mb-16">
          Why Choose <span className="text-indigo-500">DADAP</span>?
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-6 h-[800px] md:h-[600px]">
          {/* Large Card 1 */}
          <div className="col-span-1 md:col-span-2 row-span-2 bg-white/[0.02] border border-white/10 rounded-3xl p-10 flex flex-col justify-between group hover:bg-white/[0.04] transition-colors relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-indigo-500/20 transition-colors" />
             <div>
               <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center mb-8">
                 <Zap size={32} className="text-yellow-400" />
               </div>
               <h3 className="text-3xl font-black uppercase tracking-tight mb-4">Real-Time Analysis</h3>
               <p className="text-zinc-400 leading-relaxed">
                 면접 진행 중 당신의 표정, 목소리 톤, 시선 처리를 실시간으로 분석합니다. 단순한 답변 내용을 넘어, 면접관에게 전달되는 비언어적 신호까지 캐치하여 완벽한 면접 태도를 코칭합니다.
               </p>
             </div>
             <div className="mt-8 flex gap-2">
                {['Eye Contact', 'Voice Tone', 'Facial Exp'].map(tag => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                    {tag}
                  </span>
                ))}
             </div>
          </div>

          {/* Medium Card 2 */}
          <div className="col-span-1 md:col-span-2 bg-white/[0.02] border border-white/10 rounded-3xl p-8 flex flex-col justify-center group hover:bg-white/[0.04] transition-colors relative overflow-hidden">
             <div className="absolute bottom-0 left-0 w-40 h-40 bg-rose-500/10 rounded-full blur-[60px] pointer-events-none" />
             <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tight mb-2">Smart Archive</h3>
                  <p className="text-zinc-400 text-sm">
                    내가 틀린 문제, 다시 보고 싶은 질문을 자동으로 아카이빙합니다.
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center">
                  <Brain size={24} className="text-rose-400" />
                </div>
             </div>
          </div>

          {/* Small Card 3 */}
          <div className="col-span-1 bg-white/[0.02] border border-white/10 rounded-3xl p-8 flex flex-col justify-end group hover:bg-white/[0.04] transition-colors">
            <h3 className="text-xl font-black uppercase tracking-tight mb-2 text-emerald-400">Community</h3>
            <p className="text-zinc-500 text-xs font-bold leading-relaxed">
              함께 성장하는 개발자 커뮤니티.<br/>모의 면접 파트너를 찾으세요.
            </p>
          </div>

          {/* Small Card 4 */}
          <div className="col-span-1 bg-white/[0.02] border border-white/10 rounded-3xl p-8 flex flex-col justify-end group hover:bg-white/[0.04] transition-colors">
            <h3 className="text-xl font-black uppercase tracking-tight mb-2 text-purple-400">Gamification</h3>
            <p className="text-zinc-500 text-xs font-bold leading-relaxed">
              스트릭, 뱃지, 랭킹 시스템으로<br/>꾸준한 학습 동기를 부여합니다.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Statistics Section */}
      <section className="w-full border-y border-white/10 bg-white/[0.01] backdrop-blur-sm py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          <StatItem value="10K+" label="Active Users" />
          <StatItem value="500+" label="Interview Qs" />
          <StatItem value="98%" label="Satisfaction" />
          <StatItem value="24/7" label="AI Availability" />
        </div>
      </section>

      {/* 5. CTA Section */}
      <section className="relative w-full py-32 px-6 flex flex-col items-center text-center overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-indigo-600/20 rounded-full blur-[150px] pointer-events-none" />
        <div className="relative z-10">
          <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase mb-8">
            Ready to Start?
          </h2>
          <p className="text-zinc-400 text-lg mb-10 font-medium">
            지금 바로 DADAP과 함께 완벽한 면접 준비를 시작하세요.
          </p>
          <button 
            onClick={() => navigate('/signup')}
            className="px-10 py-5 bg-white text-black text-base font-black rounded-full hover:bg-zinc-200 transition-all shadow-xl uppercase tracking-widest active:scale-95"
          >
            Create Free Account
          </button>
        </div>
      </section>

    </div>
  );
};

/* Sub Components */
const FeatureCard = ({ icon, title, desc, delay }: { icon: React.ReactNode, title: string, desc: string, delay: number }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.6 }}
    className="p-8 border border-white/10 rounded-3xl bg-white/[0.02] hover:bg-white/[0.05] transition-all hover:-translate-y-2 group"
  >
    <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center mb-6 group-hover:border-indigo-500/50 transition-colors shadow-lg">
      {icon}
    </div>
    <h3 className="text-2xl font-black uppercase tracking-tight mb-4 group-hover:text-indigo-400 transition-colors">{title}</h3>
    <p className="text-zinc-400 leading-relaxed font-medium">
      {desc}
    </p>
  </motion.div>
);

const StatItem = ({ value, label }: { value: string, label: string }) => (
  <div className="flex flex-col items-center gap-2">
    <span className="text-5xl md:text-6xl font-black italic text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40 tracking-tighter">
      {value}
    </span>
    <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-500">
      {label}
    </span>
  </div>
);

export default AboutPage;
