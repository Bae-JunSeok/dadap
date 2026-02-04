import { useState } from 'react';
import { STARTER_STYLES, STARTER_CARD_DATA } from './Starter.constants';
import { useStarter } from './useStarter';
import ModalFrame from '../../../starter-modals/ModalFrame';
import Step1SelectDocType from '../../../starter-modals/Step1SelectDocType/Step1SelectDocType';
import Step1DocumentType from '../../../starter-modals/Step1DocumentType';
import Step2UploadForm from '../../../starter-modals/Step2UploadForm';
import Step2HistoryList from '../../../starter-modals/Step2HistoryList';
import Step3Final from '../../../starter-modals/Step3Final';
import CSCategorySelect from '../../../starter-modals/CategorySelect/CategorySelect';

const Starter = () => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { 
    isLoggedIn, 
    activeModal, 
    setActiveModal, 
    currentStep, 
    setCurrentStep, 
    subMode, 
    setSubMode, 
    selectedDocType, 
    fileName, 
    fileId, 
    displayDocType, 
    handleClose, 
    handleDocTypeSelect, 
    handleSave, 
    handleStartInterviewAPI, 
    handleNav 
  } = useStarter();



  return (
    <section className="relative w-full h-fit py-16 flex flex-col items-center overflow-visible px-4">
      <style>{STARTER_STYLES.floatingAnimation}</style>
      <div className="w-full mt-2">
        <h1 className="text-2xl font-black tracking-tighter text-text-main uppercase italic text-left">
          Start Your AI Interview
        </h1>
      </div>

      {/* 카드 데크 영역 */}
      <div className="relative w-full grid grid-cols-2 gap-4 lg:grid-cols-4 place-items-center mt-6">
        {STARTER_CARD_DATA.map((card, i) => (
          <button
            key={card.id}
            className={`${STARTER_STYLES.cardBase} ${card.bg} animate-float`}
            style={{ animationDelay: `${(i + 1) * 0.2}s` }}
            onClick={() => {
              if (card.id === 'docs' || card.id === 'cs' || card.id === 'p2p') {
                if (!isLoggedIn) { alert('로그인이 필요한 서비스입니다.'); return; }
              }
              if (card.id === 'docs') setActiveModal('DOCS');
              if (card.id === 'cs') setActiveModal('CS');
              if (card.id === 'archive') handleNav('/study');
              if (card.id === 'p2p') handleNav('/p2p');
            }}
          >
            <div className="relative z-20 flex flex-col items-center pointer-events-none w-full">
              <span className={`text-[10px] font-black mb-2 ${card.accent} group-hover:text-white tracking-[0.3em] opacity-80`}>{card.tag}</span>
              <h2 className="text-3xl font-black mb-4 tracking-tight text-text-main">{card.title}</h2>
              
              {/* START Indicator */}
              <div className={`${STARTER_STYLES.startIndicator} ${card.accent} group-hover:text-white bg-white/10 dark:bg-black/20 border border-current/20 flex items-center gap-2`}>
                START <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </div>

              <p 
                className="mt-10 text-sm font-bold text-text-sub leading-relaxed text-center whitespace-pre-line px-4 tracking-tight"
              >
                {card.desc}
              </p>
            </div>
          </button>
        ))}
      </div>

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
                  docName={fileName} 
                  docId={fileId}     
                  docType={selectedDocType} 
                  onBack={() => setCurrentStep(2)}
                  onStartInterview={handleStartInterviewAPI} 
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
