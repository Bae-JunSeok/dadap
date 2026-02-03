import ModalFrame from '../../../starter-modals/ModalFrame';
import Step1SelectDocType from '../../../starter-modals/Step1SelectDocType/Step1SelectDocType';
import Step1DocumentType from '../../../starter-modals/Step1DocumentType';
import Step2UploadForm from '../../../starter-modals/Step2UploadForm';
import Step2HistoryList from '../../../starter-modals/Step2HistoryList';
import Step3Final from '../../../starter-modals/Step3Final';
import CSCategorySelect from '../../../starter-modals/CategorySelect/CategorySelect';
import { STARTER_STYLES, STARTER_CARD_DATA } from './Starter.constants';
import { useStarter } from './useStarter';

const Starter = () => {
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
    handleNav,
  } = useStarter();

  return (
    <section className={STARTER_STYLES.container}>
      {/* 배경 장식 레이어 제거됨 */}

      {/* 헤드라인 */}
      <div className={STARTER_STYLES.headlineContainer}>
        <h1 className={STARTER_STYLES.headlineTitle}>
          다 답이 되는
        </h1>
        <p className={STARTER_STYLES.headlineSubtitle}>
          인공지능이 분석하는 맞춤형 면접 솔루션
        </p>
      </div>

      {/* 대시보드 카드 스택 */}
      <div className={STARTER_STYLES.cardWrapper}>
        {STARTER_CARD_DATA.map((card) => (
          <button 
            key={card.id} 
            className={`${STARTER_STYLES.cardBase} ${card.bg} ${card.glow} ${card.hoverGlow} shrink-0 min-w-[280px] md:min-w-0 md:w-full snap-start`}
            onClick={() => {
              if (card.id === 'docs' || card.id === 'cs') {
                if (!isLoggedIn) {
                  alert('로그인이 필요한 서비스입니다.');
                  return;
                }
              }
              if (card.id === 'docs') setActiveModal('DOCS');
              if (card.id === 'cs') setActiveModal('CS');
              if (card.id === 'archive') handleNav('/study');
            }}
          >
            {/* High-End Futuristic Graphics */}
            <div className="absolute inset-0 z-10 pointer-events-none">
              {/* Background Glow - Dynamic */}
              <div className={`absolute top-0 right-0 w-full h-full opacity-[0.05] dark:opacity-[0.12] transition-colors duration-1000 ${
                card.id === 'docs' ? 'bg-[radial-gradient(circle_at_80%_20%,#3B82F6,transparent)]' :
                card.id === 'cs' ? 'bg-[radial-gradient(circle_at_80%_20%,#A855F7,transparent)]' :
                'bg-[radial-gradient(circle_at_80%_20%,#10B981,transparent)]'
              }`}></div>
              
              {/* Floating Orbs (Auras) for depth */}
              <div className="absolute inset-0 overflow-hidden">
                <div className={`absolute -top-1/4 -left-1/4 w-1/2 h-1/2 rounded-full blur-[80px] transition-colors duration-1000 ${
                  card.id === 'docs' ? 'bg-blue-500/20 group-hover:bg-blue-500/40' :
                  card.id === 'cs' ? 'bg-purple-500/20 group-hover:bg-purple-500/40' :
                  'bg-emerald-500/20 group-hover:bg-emerald-500/40'
                }`}></div>
                <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-white/5 rounded-full blur-[60px] group-hover:bg-white/10 transition-colors duration-1000"></div>
              </div>

              {/* Bottom Edge Light */}
              <div className={`absolute bottom-0 left-0 right-0 h-[1px] opacity-40 dark:opacity-70 group-hover:opacity-100 transition-opacity duration-700 ${
                card.id === 'docs' ? 'bg-gradient-to-r from-transparent via-blue-500 to-transparent' :
                card.id === 'cs' ? 'bg-gradient-to-r from-transparent via-purple-500 to-transparent' :
                'bg-gradient-to-r from-transparent via-emerald-500 to-transparent'
              }`}></div>
              
              {/* White Bottom Reflection/Shade */}
              <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-white/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            </div>

            <div className="relative z-20 w-full flex flex-col items-center">
              <div className="mb-4 flex flex-col items-center gap-1.5">
                <span className={`${STARTER_STYLES.cardTag} ${card.accent}`}>
                  {card.tag}
                </span>
              </div>

              <div className="relative w-full h-20 flex items-center justify-center">
                <h2 className={STARTER_STYLES.cardTitle}>
                  {card.title}
                </h2>
                
                <p className={STARTER_STYLES.cardDescription}>
                  {card.desc}
                </p>
              </div>

              <div className={`${STARTER_STYLES.startButtonText} ${card.accent === 'text-blue-500' ? 'group-hover:text-blue-500' : card.accent === 'text-purple-500' ? 'group-hover:text-purple-500' : 'group-hover:text-emerald-500'}`}>
                START
                <div className={`${STARTER_STYLES.startButtonIconContainer} ${
                  card.id === 'docs' ? 'group-hover:bg-blue-500 group-hover:border-blue-500 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.6)]' :
                  card.id === 'cs' ? 'group-hover:bg-purple-500 group-hover:border-purple-500 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.6)]' :
                  'group-hover:bg-emerald-500 group-hover:border-emerald-500 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.6)]'
                } group-hover:text-white`}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <style>{STARTER_STYLES.animateFadeInUp}</style>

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
                  docName={fileName} 
                  docId={fileId}     
                  docType={selectedDocType} 
                  onBack={() => {
                    if (fileId) {
                      setCurrentStep(2);
                    } else {
                      setCurrentStep(2); 
                    }
                  }}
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