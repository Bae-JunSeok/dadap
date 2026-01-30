import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { type RootState } from '../../redux/store';
import ModalFrame from '../../components/starter-modals/ModalFrame';
import Step1SelectDocType from '../../components/starter-modals/Step1SelectDocType';
import Step1DocumentType from '../../components/starter-modals/Step1DocumentType';
import Step2UploadForm from '../../components/starter-modals/Step2UploadForm';
import Step2HistoryList from '../../components/starter-modals/Step2HistoryList';
import Step3Final from '../../components/starter-modals/Step3Final';
import CSCategorySelect from '../../components/starter-modals/CategorySelect';
import { interviewService } from '../../api/interviewService';

const STYLES = {
  // 배경색 및 장식 요소 제거, 레이아웃 구조 유지
  container: "relative flex flex-col items-center text-white font-sans overflow-hidden h-full", 
  // 반응형 그리드: 모바일(1열) -> 태블릿(2열) -> 데스크톱(3열)
  cardWrapper: "relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full max-w-screen-xl mx-auto px-4 md:px-8 py-6 overflow-y-auto md:overflow-visible custom-scrollbar",
  
  cardBase: `
    group relative flex flex-col items-center justify-center p-10 text-center
    aspect-square rounded-[3rem] overflow-hidden
    bg-white border border-zinc-100
    hover:shadow-2xl hover:shadow-black/5
    appearance-none outline-none focus:outline-none select-none
    transition-[border-radius] duration-1000 ease-in-out
    hover:rounded-[50%]
  `,
};

const CARD_DATA = [
  { 
    id: 'docs', 
    tag: 'SYSTEM 01', 
    title: '경험 면접', 
    desc: '이력서와 포트폴리오의 맥락을 분석하여 질문을 도출합니다.', 
    bg: '', 
    accent: 'text-blue-600', 
    glow: '', 
    hoverGlow: ''
  },
  { 
    id: 'cs', 
    tag: 'SYSTEM 02', 
    title: 'IT 기술 면접', 
    desc: '컴퓨터 과학의 핵심 원리를 심층 검증합니다.', 
    bg: '', 
    accent: 'text-purple-600', 
    glow: '', 
    hoverGlow: ''
  },
  { 
    id: 'archive', 
    tag: 'SYSTEM 03', 
    title: '학습 아카이브', 
    desc: '전략적으로 합격 가능성을 높이는 데이터를 제공합니다.', 
    bg: '', 
    accent: 'text-pink-600', 
    glow: '', 
    hoverGlow: ''
  }
];

const Starter = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const [activeModal, setActiveModal] = useState<'NONE' | 'DOCS' | 'CS'>('NONE');
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1); // 1: Type Choice, 2: Method Choice, 3: Upload/History, 4: Final
  const [subMode, setSubMode] = useState<'MAIN' | 'NEW' | 'HISTORY'>('MAIN');
  
  const [selectedDocType, setSelectedDocType] = useState<'RESUME' | 'PORTFOLIO'>('RESUME');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileId, setFileId] = useState<number | null>(null);

  const displayDocType = selectedDocType === 'RESUME' ? '자기소개서' : '포트폴리오';

  const handleClose = () => {
    setActiveModal('NONE');
    setTimeout(() => {
      setCurrentStep(1);
      setSubMode('MAIN');
      setFileName(null);
      setFileId(null);
    }, 300);
  };

  const handleDocTypeSelect = (type: 'RESUME' | 'PORTFOLIO') => {
    setSelectedDocType(type);
    setCurrentStep(2);
  };

  const handleSave = (name: string, id?: number) => {
    setFileName(name);
    if (id) setFileId(id);
    setSubMode('MAIN');
    setCurrentStep(3); // Go to Final Step
  };

  const handleStartInterviewAPI = async (mode: 'practice' | 'real', docType: 'RESUME' | 'PORTFOLIO', id: number | null) => {
    if (!id) {
      alert('서류 ID가 없습니다. 서류를 선택하거나 새로 등록해주세요.');
      return;
    }

    try {
      const requestData = {
        interviewType: 'PORTFOLIO' as const,
        runMode: mode.toUpperCase() as 'PRACTICE' | 'REAL', // Convert to uppercase
        portfolioId: id, // Use the selected document ID
        targetQuestionCount: 5,
        optionJson: JSON.stringify({ difficulty: 'easy' }),
      };
      
      const response = await interviewService.createInterview(requestData);
      const interviewId = response.interviewId;

      handleClose(); // Close the modal
      navigate('/interview/check', { 
        state: { 
          mode,
          interviewType: 'PORTFOLIO',
          portfolioId: id,
          interviewId: interviewId, // Pass the new interviewId
          docName: fileName, // Pass the selected document name
          docType: docType, // Pass the selected document type
        } 
      });

    } catch (error) {
      console.error("면접 시작 API 호출 실패:", error);
      alert("면접 시작에 실패했습니다. 다시 시도해주세요.");
    }
  };

  useEffect(() => {
    const handler = (e: Event) => {
      try {
        const detail = (e as CustomEvent).detail as { modal?: 'DOCS' | 'CS' } | undefined;
        if (detail?.modal === 'DOCS') setActiveModal('DOCS');
        if (detail?.modal === 'CS') setActiveModal('CS');
      } catch (err) {
        // ignore
      }
    };
    window.addEventListener('openStarterModal', handler as EventListener);
    return () => window.removeEventListener('openStarterModal', handler as EventListener);
  }, []);

  return (
    <section className={STYLES.container}>
      {/* 배경 장식 레이어 제거됨 */}

      {/* 헤드라인 */}
      <div className="relative z-20 text-center mb-4 animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-white mb-4 leading-relaxed">
          AI와 함께, <br />당신의 커리어를 완성하세요
        </h1>
        <p className="text-zinc-500 text-xs md:text-sm font-bold tracking-[0.5em] uppercase">
          인공지능이 분석하는 맞춤형 면접 솔루션
        </p>
      </div>

      {/* 대시보드 카드 스택 */}
      <div className={STYLES.cardWrapper}>
        {CARD_DATA.map((card) => (
          <button 
            key={card.id} 
            className={`${STYLES.cardBase} ${card.bg} ${card.glow} ${card.hoverGlow} shrink-0 min-w-[300px] md:min-w-0 md:w-full snap-start transition-[border-radius]`}
            onClick={() => {
              if (card.id === 'docs' || card.id === 'cs') {
                if (!isLoggedIn) {
                  alert('로그인이 필요한 서비스입니다.');
                  return;
                }
              }
              if (card.id === 'docs') setActiveModal('DOCS');
              if (card.id === 'cs') setActiveModal('CS');
              if (card.id === 'archive') navigate('/study');
            }}
          >

            <div className="relative z-20 w-full flex flex-col items-center">
              <div className="mb-4 flex flex-col items-center gap-1.5">
                <span className={`text-[10px] font-black tracking-[0.5em] uppercase ${card.accent}`}>
                  {card.tag}
                </span>
              </div>

              <div className="relative w-full h-24 flex items-center justify-center">
                {/* 제목: 평상시 노출, 블랙 텍스트 */}
                <h2 className="text-3xl font-black tracking-tighter text-zinc-900 transition-all duration-0 group-hover:opacity-0">
                  {card.title}
                </h2>
                
                {/* 설명글: 호버 시 노출, 블랙 텍스트, 폰트 크기 상향 */}
                <p className="absolute inset-0 flex items-center justify-center text-black text-[16px] font-bold leading-snug max-w-[80%] mx-auto opacity-0 group-hover:opacity-100 transition-all duration-0 pointer-events-none">
                  {card.desc}
                </p>
              </div>

              <div className="mt-8 flex items-center gap-3 text-[11px] font-black tracking-[0.3em] text-zinc-400 group-hover:text-black transition-all duration-300">
                START
                <div className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center group-hover:bg-black group-hover:text-white group-hover:border-black transition-all duration-500 shadow-xl">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <style>{`
        .animate-fade-in-up { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* [MODAL SYSTEM] */}
      <ModalFrame isOpen={activeModal !== 'NONE'} onClose={handleClose}>
        <div className="w-full">
          {activeModal === 'DOCS' && (
            <div className="relative z-20">
              {currentStep === 1 && (
                <Step1SelectDocType 
                  onSelect={handleDocTypeSelect}
                  onBack={handleClose}
                />
              )}
              
              {currentStep === 2 && subMode === 'MAIN' && (
                <Step1DocumentType 
                  title={displayDocType}
                  onNew={() => setSubMode('NEW')}
                  onHistory={() => setSubMode('HISTORY')}
                  onBack={() => setCurrentStep(1)}
                />
              )}

              {subMode === 'NEW' && (
                <Step2UploadForm 
                  type={displayDocType} 
                  uploadType={selectedDocType}
                  onBack={() => setSubMode('MAIN')} 
                  onConfirm={handleSave} 
                />
              )}

              {subMode === 'HISTORY' && (
                <Step2HistoryList 
                  type={displayDocType} 
                  onBack={() => setSubMode('MAIN')} 
                  onConfirm={handleSave} 
                />
              )}

              {currentStep === 3 && (
                <Step3Final 
                  docName={fileName} // Pass the name of the selected document
                  docId={fileId}     // Pass the ID of the selected document
                  docType={selectedDocType} // Pass the type of the selected document
                  onBack={() => {
                    // If no file is selected (e.g., direct to final after upload), go back to step 2 (document selection)
                    // If a file was selected from history or uploaded, and then user goes back, it goes to step 2 as well
                    if (fileId) {
                      setCurrentStep(2);
                    } else {
                      setCurrentStep(2); // If no fileId, go back to document type selection
                    }
                  }}
                  onStartInterview={handleStartInterviewAPI} // New prop for API call
                />
              )}
            </div>
          )}
          {activeModal === 'CS' && <CSCategorySelect onBack={handleClose} />}
        </div>
      </ModalFrame>
    </section>
  );
};

export default Starter;