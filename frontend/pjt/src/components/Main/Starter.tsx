import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ModalFrame from '../starter-modals/ModalFrame';
import Step1DocumentType from '../starter-modals/Step1DocumentType';
import Step2UploadForm from '../starter-modals/Step2UploadForm';
import Step2HistoryList from '../starter-modals/Step2HistoryList';
import Step3Final from '../starter-modals/Step3Final';
import CSCategorySelect from '../starter-modals/CategorySelect';

const STYLES = {
  // 배경: 순수 블랙 고정
  container: "relative flex flex-col items-center justify-center bg-[#000000] text-white font-sans overflow-hidden min-h-screen",
  cardWrapper: "relative z-10 grid w-full max-w-7xl mx-auto grid-cols-1 md:grid-cols-3 gap-10 px-8",
  
  // 가독성을 위해 내부 휘도(bg-white)와 테두리 명도 상향
  cardBase: `
    group relative flex flex-col items-start justify-between p-10 h-[400px] 
    transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
    rounded-[3rem] backdrop-blur-[60px]
    bg-white/[0.12] border border-white/[0.25] 
    hover:border-white/[0.5] hover:-translate-y-4
    appearance-none outline-none focus:outline-none select-none overflow-hidden
  `,
};

const CARD_DATA = [
  {
    id: 'docs',
    tag: 'SYSTEM 01',
    title: '경험 면접',
    desc: '이력서와 포트폴리오의 맥락을 정밀 분석하여, 실무 중심의 고도화된 질문을 도출합니다.',
    // 색상은 저명도로 유지, 화이트 팅크가 밝기를 주도
    bg: 'bg-[#002B4D]/[0.4]', 
    accent: 'text-[#00D2FF]',
    glow: 'shadow-[inset_0_0_30px_rgba(255,255,255,0.1),0_20px_60px_rgba(0,0,0,0.8)]',
    hoverGlow: 'group-hover:shadow-[0_0_80px_rgba(0,210,255,0.25)]'
  },
  {
    id: 'cs',
    tag: 'SYSTEM 02',
    title: 'IT 기술 면접',
    desc: '컴퓨터 과학의 핵심 원리를 RAG 기반 LLM이 심층 검증하여 기술적 완성도를 진단합니다.',
    bg: 'bg-[#332200]/[0.4]', 
    accent: 'text-[#FFB300]',
    glow: 'shadow-[inset_0_0_30px_rgba(255,255,255,0.1),0_20px_60px_rgba(0,0,0,0.8)]',
    hoverGlow: 'group-hover:shadow-[0_0_80px_rgba(255,179,0,0.25)]'
  },
  {
    id: 'archive',
    tag: 'SYSTEM 03',
    title: '학습 아카이브',
    desc: '검증된 모범 답안과 유형별 연습 데이터를 통해 합격 가능성을 전략적으로 높입니다.',
    bg: 'bg-[#330022]/[0.4]', 
    accent: 'text-[#FF00AD]',
    glow: 'shadow-[inset_0_0_30px_rgba(255,255,255,0.1),0_20px_60px_rgba(0,0,0,0.8)]',
    hoverGlow: 'group-hover:shadow-[0_0_80px_rgba(255,0,173,0.25)]'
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
      {/* 헤드라인 위계 강화 */}
      <div className="relative z-20 text-center mb-16 animate-fade-in-up">
        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter text-white mb-6 drop-shadow-[0_0_40px_rgba(255,255,255,0.4)]">
          ELEVATE YOUR <span className="opacity-40">DEV CAREER</span>
        </h1>
        <p className="text-zinc-500 text-sm md:text-base font-bold tracking-[0.5em] uppercase">
          Precision AI Interview Architecture
        </p>
      </div>

      <div className={STYLES.cardWrapper}>
        {CARD_DATA.map((card) => (
          <button 
            key={card.id} 
            className={`${STYLES.cardBase} ${card.bg} ${card.glow} ${card.hoverGlow}`}
            onClick={() => {
              if (card.id === 'docs') setActiveModal('DOCS');
              if (card.id === 'cs') setActiveModal('CS');
              if (card.id === 'archive') navigate('/study');
            }}
          >
            {/* 고휘도 Specular Line: 유리의 상단 반사광을 더 밝게(via-white/60) 조정 */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/60 to-transparent pointer-events-none" />
            
            <div className="relative z-20 w-full text-left">
              <div className="mb-6">
                <span className={`text-[10px] font-black tracking-[0.4em] uppercase ${card.accent} px-3 py-1 rounded bg-white/10 border border-white/20`}>
                  {card.tag}
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight mb-5 drop-shadow-md">
                {card.title}
              </h2>
              <p className="text-zinc-200 text-base font-medium leading-relaxed group-hover:text-white transition-colors duration-500">
                {card.desc}
              </p>
            </div>

            <div className="relative z-20 flex items-center justify-between w-full mt-auto">
              <div className="flex items-center gap-5 text-xs font-black tracking-[0.3em] text-white/70 group-hover:text-white transition-all duration-500">
                START PROCESS
                <div className="w-12 h-12 rounded-full border-2 border-white/40 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all duration-500 shadow-2xl">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              </div>
            </div>
            
            {/* 표면 반사 틴트 상향 (bg-white/[0.04]) */}
            <div className="absolute inset-0 bg-white/[0.04] pointer-events-none" />
          </button>
        ))}
      </div>

      <style>{`
        .animate-fade-in-up {
          animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* 모달 연동 */}
      <ModalFrame isOpen={activeModal !== 'NONE'} onClose={handleClose}>
        {activeModal === 'DOCS' && (
          <>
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
            {subMode === 'NEW' && <Step2UploadForm type={docType} onBack={() => setSubMode('MAIN')} onConfirm={handleSave} />}
            {subMode === 'HISTORY' && <Step2HistoryList type={docType} onBack={() => setSubMode('MAIN')} onConfirm={handleSave} />}
            {currentStep === 3 && (
              <Step3Final resume={resumeName} portfolio={portfolioName} onBack={() => setCurrentStep(2)} onStart={() => { handleClose(); }} />
            )}
          </>
        )}
        {activeModal === 'CS' && <CSCategorySelect onBack={handleClose} />}
      </ModalFrame>
    </section>
  );
};

export default Starter;