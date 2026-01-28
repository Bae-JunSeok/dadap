import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { interviewService } from '../../api/interviewService';

// 카테고리별 스타일 매핑
const CATEGORY_COLOR_MAP: Record<string, { name: string; mainHex: string; darkHex: string; lightHex: string; colorClass: string; bgClass: string; borderClass: string }> = {
  os: { name: 'OS', mainHex: '#60A5FA', darkHex: '#1E40AF', lightHex: '#BFDBFE', colorClass: 'text-white', bgClass: 'bg-blue-400/10', borderClass: 'border-blue-400/30' },
  network: { name: 'NETWORK', mainHex: '#C084FC', darkHex: '#6B21A8', lightHex: '#DDD6FE', colorClass: 'text-white', bgClass: 'bg-purple-400/10', borderClass: 'border-purple-400/30' },
  ds: { name: 'DSA', mainHex: '#F472B6', darkHex: '#9D174D', lightHex: '#FBCFE8', colorClass: 'text-white', bgClass: 'bg-pink-400/10', borderClass: 'border-pink-400/30' },
  db: { name: 'DB', mainHex: '#FACC15', darkHex: '#A16207', lightHex: '#FEF08A', colorClass: 'text-white', bgClass: 'bg-yellow-400/10', borderClass: 'border-yellow-400/30' },
  backend: { name: 'BE', mainHex: '#4ADE80', darkHex: '#166534', lightHex: '#DCFCE7', colorClass: 'text-white', bgClass: 'bg-green-400/10', borderClass: 'border-green-400/30' },
  frontend: { name: 'FE', mainHex: '#22D3EE', darkHex: '#0E7490', lightHex: '#CFFAFE', colorClass: 'text-white', bgClass: 'bg-cyan-400/10', borderClass: 'border-cyan-400/30' },
  cs: { name: 'CS', mainHex: '#94A3B8', darkHex: '#475569', lightHex: '#CBD5E1', colorClass: 'text-white', bgClass: 'bg-slate-400/10', borderClass: 'border-slate-400/30' },
};

// 기본 데이터 풀 (API 로딩 실패 시 사용)
const FALLBACK_POOL = [
  { id: 'processes-threads', category: "os", title: "프로세스와 스레드", desc: "운영체제에서 실행되는 프로그램의 단위와 그 안의 실행 흐름을 이해합니다." },
  { id: 'tcp-ip', category: "network", title: "TCP/IP 4계층 모델", desc: "인터넷 통신의 핵심 프로토콜 스택과 각 계층의 역할을 심층 분석합니다." },
  { id: 'sql-joins', category: "db", title: "SQL JOIN의 종류와 활용법", desc: "관계형 데이터베이스에서 여러 테이블을 연결하는 다양한 JOIN 연산자를 학습합니다." },
  { id: 'javascript', category: "ds", title: "JavaScript 비동기 처리", desc: "싱글 스레드 JavaScript에서 비동기 작업을 처리하는 이벤트 루프와 Promise를 다룹니다." },
  { id: 'css', category: "ds", title: "CSS 핵심 원리", desc: "웹 페이지 스타일링의 기본이 되는 선택자, 계단식 상속, 박스 모델을 심도 있게 탐구합니다." },
  { id: 'html', category: "os", title: "HTML의 구조와 원칙", desc: "웹 문서의 뼈대를 이루는 HTML의 기본 구조와 접근성, SEO 원칙을 이해합니다." },
];

interface CardItem {
  id: string | number;
  category: string;
  title: string;
  desc: string;
  questionId?: number;
}

const Premium3DArchive: React.FC = () => {
  const navigate = useNavigate();
  const [dataPool, setDataPool] = useState<CardItem[]>(FALLBACK_POOL);
  const [selected, setSelected] = useState<CardItem | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  
  // API 데이터 로드 (카테고리별 랜덤 3개씩)
  useEffect(() => {
    const fetchStudyData = async () => {
      try {
        const categories = [
          { id: 1, key: 'db' },       // DB
          { id: 2, key: 'cs' },       // CS
          { id: 3, key: 'frontend' }, // FE
          { id: 4, key: 'backend' },  // BE
          { id: 5, key: 'network' },  // NETWORK
          { id: 6, key: 'ds' }        // DATA STR
        ];

        const requests = categories.map(cat => 
          interviewService.getQuestions({ categoryId: cat.id, page: 0, size: 10 })
            .then(res => ({ key: cat.key, items: (res as any).items || [] }))
            .catch(() => ({ key: cat.key, items: [] }))
        );

        const results = await Promise.all(requests);
        
        let combinedItems: CardItem[] = [];

        results.forEach(({ key, items }) => {
          if (items.length > 0) {
            const shuffled = [...items].sort(() => Math.random() - 0.5).slice(0, 3);
            const mapped = shuffled.map((it: any) => {
                let finalCat = key;
                if (key === 'cs') {
                     const t = it.title.toUpperCase();
                     if (t.includes('OS') || t.includes('운영체제') || t.includes('프로세스') || t.includes('스레드') || t.includes('메모리')) {
                         finalCat = 'os';
                     }
                }
                return {
                    id: it.questionId,
                    questionId: it.questionId,
                    category: finalCat,
                    title: it.title,
                    desc: "학습 아카이브에서 상세 내용을 확인하세요."
                };
            });
            combinedItems = [...combinedItems, ...mapped];
          }
        });

        if (combinedItems.length > 0) {
          setDataPool(combinedItems.sort(() => Math.random() - 0.5));
        }
      } catch (e) {
        console.error("Failed to load slider data:", e);
      }
    };
    fetchStudyData();
  }, []);

  // Drag & Animation State
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startPos, setStartPos] = useState(0);
  const [velocity, setVelocity] = useState(0); // For inertia effect
  const requestRef = React.useRef<number | null>(null);
  const lastTimeRef = React.useRef<number | null>(null);

  const displayItems = useMemo(() => {
    // 5 sets to ensure seamless infinite loop buffer while maintaining performance
    // 데이터 풀이 바뀌면 다시 섞어서 배치
    const shuffled = [...dataPool].sort(() => Math.random() - 0.5);
    return Array(5).fill(shuffled).flat();
  }, [dataPool]);

  // Card layout constants
  const CARD_WIDTH = 280;
  const CARD_MARGIN = -64; // -ml-16 = -64px
  const EFFECTIVE_WIDTH = CARD_WIDTH + CARD_MARGIN;
  // Use displayItems length for TOTAL_WIDTH calculation
  const TOTAL_WIDTH = displayItems.length * EFFECTIVE_WIDTH;
  
  // Infinite Scroll Logic with Drag Support
  const animate = (time: number) => {
    if (lastTimeRef.current !== undefined) {
      // Auto scroll if not paused and not dragging
      if (!isPaused && !isDragging) {
        // Base speed
        setVelocity(prev => {
          return prev * 0.95 + (-0.4) * 0.05; // Slightly faster base speed
        });
        setPosition(prev => {
          const next = prev + velocity;
          // Wrap around logic for infinite loop
          if (next <= -TOTAL_WIDTH / 2) return next + (TOTAL_WIDTH / 2);
          if (next >= 0) return next - (TOTAL_WIDTH / 2);
          return next;
        });
      } else if (isDragging) {
        setVelocity(0); 
      } else if (isPaused && !isDragging) {
         setVelocity(prev => prev * 0.95);
         setPosition(prev => {
            const next = prev + velocity;
            // Wrap around logic
            if (next <= -TOTAL_WIDTH / 2) return next + (TOTAL_WIDTH / 2);
            if (next >= 0) return next - (TOTAL_WIDTH / 2);
            return next;
         });
      }
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  React.useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [isPaused, isDragging, velocity]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.pageX);
    setStartPos(position);
    setIsPaused(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const currentX = e.pageX;
    const diff = currentX - startX;
    setPosition(prev => {
        const next = startPos + diff;
        // Wrap around logic during drag
        if (next <= -TOTAL_WIDTH / 2) return next + (TOTAL_WIDTH / 2);
        if (next >= 0) return next - (TOTAL_WIDTH / 2);
        return next;
    });
    setVelocity(diff * 0.1);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsPaused(false);
  };

  const handleMouseLeave = () => {
    if (isDragging) {
      setIsDragging(false);
      setIsPaused(false);
    }
  };

  return (
    <div className="w-full flex flex-col font-sans selection:bg-white/20 relative select-none">


      <style>{`
        /* Remove CSS animation styles as we use JS */
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 10px; }
      `}</style>

      <main 
        className="flex-1 w-full h-[50vh] min-h-[400px] flex justify-center items-center [perspective:4000px] overflow-hidden py-10 md:py-20 cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <div 
          className="flex w-max"
          style={{ transform: `translateX(${position}px)` }}
        >
          {displayItems.map((item, index) => {
            const currentCategory = CATEGORY_COLOR_MAP[item.category] || CATEGORY_COLOR_MAP.os;

            return (
              <div
                key={index}
                // Removed mouse events here to let parent handle drag
                // But click needs to distinguish drag vs click (simple way: check velocity or time)
                onClick={() => {
                   if (Math.abs(velocity) < 1) setSelected(item); 
                }}
                className="group relative w-[280px] h-[200px] shrink-0 -ml-16 transition-transform duration-700
                           [transform-style:preserve-3d]
                           [transform:rotateY(-32deg)_rotateX(8deg)_rotateZ(6deg)]
                           hover:[transform:rotateY(-5deg)_rotateX(0deg)_rotateZ(0deg)_translateZ(200px)_scale(1.1)]
                           hover:z-[2000!important] cursor-pointer"
                style={{ zIndex: displayItems.length - index }}
              >
                {/* 1. 폴더 뒷면 (원래 디자인 유지) */}
                <div className="absolute inset-0 rounded-2xl shadow-[40px_40px_80px_rgba(0,0,0,0.8)] border border-white/5 overflow-hidden"
                     style={{ background: `linear-gradient(145deg, ${currentCategory.darkHex}, ${currentCategory.mainHex}66)` }}>
                  <div className="absolute -top-3 left-0 w-20 h-6 rounded-t-xl border-t border-white/10" style={{ backgroundColor: currentCategory.darkHex }} />
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                </div>

                {/* 2. 내부 종이 (제목 전체 표시 및 자동 높이) */}
                <div className="absolute inset-x-4 bottom-4 min-h-[160px] bg-white/[0.08] backdrop-blur-md rounded-lg shadow-2xl
                                flex flex-col items-end justify-center p-6 transition-all duration-500 ease-out
                                [transform:translateZ(10px)] group-hover:-translate-y-28 z-[2] border-b border-white/20">
                  <span className="text-white/60 text-[10px] font-bold uppercase mb-2 tracking-[0.2em] border-b border-white/10 pb-1">Document</span>
                  <h3 className="text-white text-lg md:text-xl font-black leading-snug text-right transition-all group-hover:scale-105 break-keep line-clamp-3 overflow-hidden text-ellipsis">
                    {item.title}
                  </h3>
                </div>

                {/* 3. 폴더 앞면 (원래 디자인 유지) */}
                <div className="absolute inset-x-0 bottom-0 h-[130px] rounded-b-2xl [transform:translateZ(40px)] z-[3]
                                flex flex-col justify-end items-end p-6 border-t border-white/20 shadow-[-20px_-20px_40px_rgba(0,0,0,0.4)]"
                     style={{ background: `linear-gradient(to top right, ${currentCategory.mainHex}, ${currentCategory.lightHex}44)`, backdropFilter: 'blur(4px)' }}>
                  <div className="text-right w-full overflow-hidden">
                    <p className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em] mb-0.5">Index Section</p>
                    <h4 className={`single-line-truncate text-lg md:text-xl font-black leading-tight tracking-tighter drop-shadow-md ${currentCategory.colorClass}`}>
                      {currentCategory.name}
                    </h4>
                  </div>
                  <div className="absolute top-4 left-5 font-mono text-[8px] text-white/30 tracking-widest vertical-rl">
                    REF: {2026 + index}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* 상세 모달 (복구 및 제목 크기 최적화) */}
      {selected && (
        <div className="fixed inset-0 z-[10000] bg-black/90 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in duration-200"
             onClick={() => setSelected(null)}>
          <div className="relative bg-[#111] text-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden transform animate-in zoom-in-95 duration-300 border border-white/10"
               onClick={e => e.stopPropagation()}>
            
            {/* 배경 데코레이션 */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-white/5 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            
            <div className="flex flex-col md:flex-row h-full max-h-[85vh]">
              {/* 왼쪽: 타이틀 및 핵심 정보 */}
              <div className="w-full md:w-2/5 p-8 md:p-12 bg-white/[0.02] border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between relative overflow-hidden">
                <div className={`absolute inset-0 opacity-10 ${CATEGORY_COLOR_MAP[selected.category]?.bgClass.replace('/10', '/30')}`} />
                
                <div className="relative z-10">
                  <span className={`inline-block text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest mb-6 ${CATEGORY_COLOR_MAP[selected.category]?.bgClass} ${CATEGORY_COLOR_MAP[selected.category]?.colorClass} border ${CATEGORY_COLOR_MAP[selected.category]?.borderClass}`}>
                    {CATEGORY_COLOR_MAP[selected.category]?.name}
                  </span>
                  {/* 제목 크기 축소: text-5xl -> text-3xl md:text-4xl */}
                  <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight mb-6">
                    {selected.title}
                  </h2>
                  <div className="w-12 h-1 bg-white/20 rounded-full" />
                </div>

                <div className="relative z-10 mt-12 md:mt-0 space-y-4 text-xs font-mono text-white/40">
                   <p>DOC-ID: {String(selected.id).toUpperCase()}</p>
                   <p>ACCESS: LEVEL-3</p>
                   <p>DATE: 2026.01.21</p>
                </div>
              </div>

              {/* 오른쪽: 상세 내용 및 액션 */}
              <div className="w-full md:w-3/5 p-8 md:p-12 flex flex-col">
                <div className="flex justify-end mb-4">
                  <button onClick={() => setSelected(null)} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                    <svg className="w-6 h-6 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
                  <p className="text-lg md:text-xl font-medium leading-relaxed text-zinc-300">
                    {selected.desc}
                  </p>
                  <p className="mt-6 text-base text-zinc-500 leading-relaxed">
                    이 문서는 CS 지식 아카이브의 일부입니다. 전체 내용을 확인하고 학습 기록에 반영하려면 아래 버튼을 클릭하여 상세 페이지로 이동하세요.
                  </p>
                </div>

                <div className="mt-8 pt-8 border-t border-white/10 flex justify-end">
                  <button
                    onClick={() => {
                      const targetId = selected.questionId || selected.id;
                      // 숫자인지 체크
                      if (typeof targetId === 'number' || !isNaN(Number(targetId))) {
                          // 제목과 카테고리 정보를 state로 함께 전달
                          navigate('/study/post/' + targetId, { 
                            state: { 
                              title: selected.title, 
                              category: selected.category 
                            } 
                          });
                      } else {
                          // 폴백 데이터인 경우 (문자열 ID) -> 그냥 학습 메인으로 이동
                          navigate('/study');
                      }
                      window.scrollTo(0, 0);
                    }}
                    className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                  >
                    문서 전체 보기 
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-white/20 text-[10px] font-black tracking-[0.3em] uppercase animate-pulse pointer-events-none">
        SWIPE TO EXPLORE · TAP TO VIEW DETAILS
      </div>
    </div>
  );
};

export default Premium3DArchive;