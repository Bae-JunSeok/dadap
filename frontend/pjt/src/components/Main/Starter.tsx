import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// [교정] 사용자가 명시한 'Starter-modals' 대소문자 및 상위 경로(../) 적용
import ModalFrame from '../starter-modals/ModalFrame';
import Step1DocumentType from '../starter-modals/Step1DocumentType';
import Step2UploadForm from '../starter-modals/Step2UploadForm';
import Step2HistoryList from '../starter-modals/Step2HistoryList';
import Step3Final from '../starter-modals/Step3Final';
import CSCategorySelect from '../starter-modals/CategorySelect';

const STYLES = {
  container: "relative flex flex-col items-center justify-center w-full h-full bg-[#050505] text-white font-sans overflow-hidden",
  galaxyPoint: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none",
  cardWrapper: "relative z-10 grid w-full max-w-7xl mx-auto grid-cols-1 md:grid-cols-3 gap-8 px-8",
  cardBase: `
    group relative flex flex-col items-start justify-between p-8 h-[360px] 
    transition-all duration-500 ease-out
    border border-white/10 rounded-[2.5rem] bg-white/[0.02] backdrop-blur-sm
    hover:bg-white/[0.05] hover:border-white/20 hover:-translate-y-2 hover:shadow-2xl overflow-hidden
  `,
};

const CARD_DATA = [
  {
    id: 'docs',
    tag: 'DOCUMENT BASED',
    title: '경험 면접',
    desc: 'AI가 당신의 이력서와 포트폴리오를 분석하여, 개인화된 질문을 생성하고 깊이 있는 경험을 끌어냅니다.',
    color: 'from-blue-600/30',
    accent: 'text-blue-500',
    glow: 'bg-blue-500/20'
  },
  {
    id: 'cs',
    tag: 'TECHNICAL',
    title: 'IT 기술 면접',
    desc: '네트워크, OS, DB 등 핵심 CS 지식을 RAG 기반 LLM이 심층적으로 질문하여 당신의 기술 역량을 정확히 진단합니다.',
    color: 'from-purple-600/30',
    accent: 'text-purple-500',
    glow: 'bg-purple-600/20'
  },
  {
    id: 'archive',
    tag: 'PRACTICE',
    title: '학습 아카이브',
    desc: '다양한 유형의 모의 면접 질문과 검증된 모범 답안을 제공합니다. 꾸준한 연습으로 합격률을 높여보세요.',
    color: 'from-pink-600/30',
    accent: 'text-pink-500',
    glow: 'bg-pink-500/20'
  }
];

const Starter = () => {
  const navigate = useNavigate();
  const [activeModal, setActiveModal] = useState<'NONE' | 'DOCS' | 'CS'>('NONE');
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [subMode, setSubMode] = useState<'MAIN' | 'NEW' | 'HISTORY'>('MAIN');
  const [resumeName, setResumeName] = useState<string | null>(null);
  const [portfolioName, setPortfolioName] = useState<string | null>(null);

  const docType = currentStep === 1 ? '자기소개서' : '포트폴리오';

  const handleClose = () => {
    setActiveModal('NONE');
    setTimeout(() => {
      setCurrentStep(1);
      setSubMode('MAIN');
    }, 300);
  };

  const handleSave = (fileName: string) => {
    if (currentStep === 1) setResumeName(fileName);
    else setPortfolioName(fileName);
    setSubMode('MAIN');
    setCurrentStep(currentStep === 1 ? 2 : 3);
  };

  return (
    <section className={STYLES.container}>
      <div className={STYLES.galaxyPoint} />
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      {/* Hero Headline */}
      <div className="relative z-20 text-center mb-12 animate-fade-in-up">
        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter text-white mb-4 drop-shadow-[0_0_25px_rgba(255,255,255,0.3)] flex flex-col md:block items-center gap-2">
          ELEVATE YOUR{' '}
          <span className="text-white/90 drop-shadow-xl relative inline-block">
            DEV CAREER
          </span>
        </h1>
        <p className="text-zinc-400 text-lg md:text-xl font-medium tracking-widest uppercase">
          The Ultimate AI Coaching Platform for Developers
        </p>
      </div>

      <div className={STYLES.cardWrapper}>
        {CARD_DATA.map((card) => (
          <button 
            key={card.id} 
            className={STYLES.cardBase}
            onClick={() => {
              if (card.id === 'docs') setActiveModal('DOCS');
              if (card.id === 'cs') setActiveModal('CS');
              if (card.id === 'archive') navigate('/study');
            }}
          >
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 bg-gradient-to-tr ${card.color} via-transparent to-transparent`} />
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

      {/* Add marquee animation style inline or assumes it exists in index.css. 
          I'll add a style block just in case to ensure it works immediately. */}
      <style>{`
        .animate-fade-in-up {
          animation: fadeInUp 1s ease-out forwards;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <ModalFrame isOpen={activeModal === 'DOCS'} onClose={handleClose}>
        {(currentStep === 1 || currentStep === 2) && subMode === 'MAIN' && (
          <Step1DocumentType 
            title={docType}
            onNext={() => setCurrentStep(currentStep === 1 ? 2 : 3)}
            onNew={() => setSubMode('NEW')}
            onHistory={() => setSubMode('HISTORY')}
            onBack={() => {
              if (currentStep === 1) handleClose();
              else setCurrentStep(1);
            }}
          />
        )}
        {subMode === 'NEW' && (
          <Step2UploadForm 
            type={docType}
            onBack={() => setSubMode('MAIN')}
            onConfirm={handleSave}
          />
        )}
        {subMode === 'HISTORY' && (
          <Step2HistoryList 
            type={docType}
            onBack={() => setSubMode('MAIN')}
            onConfirm={handleSave}
          />
        )}
        {currentStep === 3 && (
          <Step3Final 
            resume={resumeName}
            portfolio={portfolioName}
            onBack={() => setCurrentStep(2)}
            onStart={() => {
              alert("면접을 시작합니다!");
              handleClose();
            }}
          />
        )}
      </ModalFrame>

      <ModalFrame isOpen={activeModal === 'CS'} onClose={handleClose}>
        <CSCategorySelect onBack={handleClose} />
      </ModalFrame>
    </section>
  );
};

export default Starter;