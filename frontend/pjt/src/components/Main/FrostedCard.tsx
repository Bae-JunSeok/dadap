import React, { useState, useMemo } from 'react';

const DATA_POOL = [
  { category: "OS", title: "MUTEX", desc: "공유 자원에 대한 접근을 제어하는 동기화 객체입니다. 오직 하나의 프로세스만 점유 가능합니다." },
  { category: "NETWORK", title: "HTTP3", desc: "UDP 기반의 QUIC 프로토콜을 사용하여 연결 설정 시간을 단축한 차세대 통신 규격입니다." },
  { category: "DATABASE", title: "NOSQL", desc: "비정형 데이터 처리에 최적화된 유연한 스키마를 가진 데이터베이스 시스템입니다." },
  { category: "ALGORITHM", title: "QUICK", desc: "분할 정복 방식을 사용하는 정렬 알고리즘으로, 평균적으로 매우 뛰어난 성능을 보입니다." },
  { category: "STRUCTURE", title: "STACK", desc: "나중에 들어온 데이터가 먼저 나가는 후입선출(LIFO) 원칙의 자료구조입니다." },
  { category: "SECURITY", title: "OAUTH", desc: "비밀번호 노출 없이 타 서비스의 자원 접근 권한을 안전하게 위임받는 프로토콜입니다." },
];

const THEMES: Record<string, { main: string; dark: string; light: string }> = {
  OS: { main: '#3b82f6', dark: '#1e40af', light: '#93c5fd' },
  NETWORK: { main: '#ef4444', dark: '#991b1b', light: '#fca5a5' },
  DATABASE: { main: '#10b981', dark: '#065f46', light: '#6ee7b7' },
  ALGORITHM: { main: '#f59e0b', dark: '#92400e', light: '#fcd34d' },
  STRUCTURE: { main: '#8b5cf6', dark: '#5b21b6', light: '#c4b5fd' },
  SECURITY: { main: '#6366f1', dark: '#3730a3', light: '#a5b4fc' },
};

const Premium3DArchive: React.FC = () => {
  const [selected, setSelected] = useState<typeof DATA_POOL[0] | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const displayItems = useMemo(() => {
    const shuffled = [...DATA_POOL].sort(() => Math.random() - 0.5);
    return [...shuffled, ...shuffled, ...shuffled];
  }, []);

  return (
    <div className="h-full w-full bg-[#050505] text-white overflow-hidden flex flex-col font-sans selection:bg-white/20 relative">
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      
      {/* Header Section */}
      <div className="relative z-20 text-center pt-24 mb-[-40px] pointer-events-none">
        <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter text-white uppercase drop-shadow-[0_0_20px_rgba(255,255,255,0.2)] flex flex-col md:block items-center gap-2">
          EXPLORE{' '}
          <span className="text-white/90 drop-shadow-xl relative z-10">
            KNOWLEDGE
          </span>
        </h2>
        <p className="text-zinc-500 font-bold tracking-[0.3em] uppercase mt-4 text-xs md:text-sm">
          Curated CS Archive & Interview Data
        </p>
      </div>

      <style>{`
        @keyframes scrollForward {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.33%); }
        }
        .animate-track { animation: scrollForward 60s linear infinite; }
        .paused { animation-play-state: paused; }

        /* 가독성을 대폭 개선한 30% 중첩 스타일 */
        .readable-overlap {
          letter-spacing: -0.16em; /* 가독성을 위한 자간 완화 */
          text-shadow: 1px 1px 0px #fff, -1px -1px 0px rgba(0,0,0,0.05);
          filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
        }
      `}</style>

      <main className="flex-1 flex items-center pl-[25vw] [perspective:4000px]">
        <div className={`flex w-max animate-track ${isPaused ? 'paused' : ''}`}>
          {displayItems.map((item, index) => {
            const theme = THEMES[item.category] || THEMES.OS;
            
            return (
              <div
                key={index}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onClick={() => setSelected(item)}
                className="group relative w-[320px] h-[220px] shrink-0 -ml-20 transition-all duration-700
                           [transform-style:preserve-3d]
                           /* 반전 기울기 설정 */
                           [transform:rotateY(-32deg)_rotateX(8deg)_rotateZ(6deg)]
                           hover:[transform:rotateY(-5deg)_rotateX(0deg)_rotateZ(0deg)_translateZ(200px)]
                           hover:z-[2000!important] cursor-pointer"
                style={{ zIndex: displayItems.length - index }}
              >
                {/* 1. 고퀄리티 폴더 뒷면 (그라디언트 및 탭 디자인) */}
                <div className="absolute inset-0 rounded-2xl shadow-[40px_40px_80px_rgba(0,0,0,0.8)] border border-white/5 overflow-hidden" 
                     style={{ background: `linear-gradient(145deg, ${theme.dark}, ${theme.main}66)` }}>
                  {/* 폴더 탭 */}
                  <div className="absolute -top-3 left-0 w-24 h-8 rounded-t-xl border-t border-white/10" style={{ backgroundColor: theme.dark }} />
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                </div>

                {/* 2. 내부 종이 (제목: 가독성 중심 우측 정렬) */}
                <div className="absolute inset-x-5 bottom-5 h-[200px] bg-[#fdfdfd] rounded-lg shadow-2xl 
                                flex flex-col items-end justify-center p-10 transition-all duration-500 ease-out
                                [transform:translateZ(25px)] group-hover:-translate-y-44 z-[2] border-b-[6px] border-black/5">
                  <span className="text-gray-400 text-[9px] font-bold uppercase mb-4 tracking-[0.3em] border-b border-gray-100 pb-1">Verified Document</span>
                  <h3 className="readable-overlap text-black text-6xl font-black italic leading-none text-right transition-all group-hover:scale-105">
                    {item.title}
                  </h3>
                </div>

                {/* 3. 폴더 앞면 (카테고리명: 우측 정렬 및 디테일 강화) */}
                <div className="absolute inset-x-0 bottom-0 h-[150px] rounded-b-2xl [transform:translateZ(55px)] z-[3]
                                flex flex-col justify-end items-end p-8 border-t border-white/20 shadow-[-20px_-20px_40px_rgba(0,0,0,0.4)]"
                     style={{ background: `linear-gradient(to top right, ${theme.main}, ${theme.light}44)`, backdropFilter: 'blur(4px)' }}>
                  
                  <div className="text-right">
                    <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-1">Index Section</p>
                    <h4 className="text-3xl font-black text-white italic leading-tight tracking-tighter drop-shadow-md">
                      {item.category}
                    </h4>
                  </div>

                  {/* 장식용 시리얼 넘버 */}
                  <div className="absolute top-6 left-8 font-mono text-[8px] text-white/30 tracking-widest vertical-rl">
                    REF-NO: {2026 + index} / DEPT: {item.category.slice(0,3)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* 상세 모달 */}
      {selected && (
        <div className="fixed inset-0 z-[10000] bg-black/95 backdrop-blur-3xl flex justify-center items-center p-6 animate-in fade-in duration-300"
             onClick={() => setSelected(null)}>
          <div className="bg-white text-black w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden transform animate-in slide-in-from-bottom-12 duration-500 ease-out"
               onClick={e => e.stopPropagation()}>
            <div className="h-4" style={{ backgroundColor: THEMES[selected.category].main }} />
            <div className="p-16">
              <div className="flex justify-between items-start mb-12">
                <div className="space-y-2">
                  <span className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest">{selected.category}</span>
                  <h2 className="text-7xl font-black italic tracking-tighter leading-none">{selected.title}</h2>
                </div>
                <button onClick={() => setSelected(null)} className="text-4xl font-light hover:rotate-90 transition-transform p-2">&times;</button>
              </div>
              <p className="text-2xl font-medium leading-[1.6] text-gray-600 border-t border-gray-100 pt-10">
                {selected.desc}
              </p>
              <div className="mt-12 flex justify-between items-center text-[10px] font-bold text-gray-300 tracking-[0.2em] uppercase">
                <span>Access Granted: 2026-01-18</span>
                <span>Archive Security: High</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interaction Hint */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-white/20 text-[10px] font-black tracking-[0.3em] uppercase animate-pulse pointer-events-none">
        Click Folder to Open
      </div>
    </div>
  );
};

export default Premium3DArchive;