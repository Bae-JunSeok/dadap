import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const CATEGORY_COLOR_MAP: Record<string, { name: string; mainHex: string; darkHex: string; lightHex: string; colorClass: string; bgClass: string; borderClass: string }> = {
  os: { name: 'OS', mainHex: '#60A5FA', darkHex: '#1E40AF', lightHex: '#BFDBFE', colorClass: 'text-white', bgClass: 'bg-blue-400/10', borderClass: 'border-blue-400/30' },
  network: { name: 'NETWORK', mainHex: '#C084FC', darkHex: '#6B21A8', lightHex: '#DDD6FE', colorClass: 'text-white', bgClass: 'bg-purple-400/10', borderClass: 'border-purple-400/30' },
  ds: { name: 'DSA', mainHex: '#F472B6', darkHex: '#9D174D', lightHex: '#FBCFE8', colorClass: 'text-white', bgClass: 'bg-pink-400/10', borderClass: 'border-pink-400/30' },
  db: { name: 'DB', mainHex: '#FACC15', darkHex: '#A16207', lightHex: '#FEF08A', colorClass: 'text-white', bgClass: 'bg-yellow-400/10', borderClass: 'border-yellow-400/30' },
  backend: { name: 'BE', mainHex: '#4ADE80', darkHex: '#166534', lightHex: '#DCFCE7', colorClass: 'text-white', bgClass: 'bg-green-400/10', borderClass: 'border-green-400/30' },
  frontend: { name: 'FE', mainHex: '#22D3EE', darkHex: '#0E7490', lightHex: '#CFFAFE', colorClass: 'text-white', bgClass: 'bg-cyan-400/10', borderClass: 'border-cyan-400/30' },
};

const DATA_POOL = [
  { id: 'processes-threads', category: "os", title: "프로세스와 스레드", desc: "운영체제에서 실행되는 프로그램의 단위와 그 안의 실행 흐름을 이해합니다." },
  { id: 'tcp-ip', category: "network", title: "TCP/IP 4계층 모델", desc: "인터넷 통신의 핵심 프로토콜 스택과 각 계층의 역할을 심층 분석합니다." },
  { id: 'sql-joins', category: "db", title: "SQL JOIN의 종류와 활용법", desc: "관계형 데이터베이스에서 여러 테이블을 연결하는 다양한 JOIN 연산자를 학습합니다." },
  { id: 'javascript', category: "ds", title: "JavaScript 비동기 처리", desc: "싱글 스레드 JavaScript에서 비동기 작업을 처리하는 이벤트 루프와 Promise를 다룹니다." },
  { id: 'css', category: "ds", title: "CSS 핵심 원리", desc: "웹 페이지 스타일링의 기본이 되는 선택자, 계단식 상속, 박스 모델을 심도 있게 탐구합니다." },
  { id: 'html', category: "os", title: "HTML의 구조와 원칙", desc: "웹 문서의 뼈대를 이루는 HTML의 기본 구조와 접근성, SEO 원칙을 이해합니다." },
];

const Premium3DArchive: React.FC = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<typeof DATA_POOL[0] | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const { theme } = useTheme();
  const bgColorClass = theme === 'light' ? 'bg-white' : 'bg-[#050505]';
  const textColorClass = theme === 'light' ? 'text-black' : 'text-white';

  const displayItems = useMemo(() => {
    const shuffled = [...DATA_POOL].sort(() => Math.random() - 0.5);
    return [...shuffled, ...shuffled, ...shuffled];
  }, []);

  return (
    <div className={`h-full w-full ${bgColorClass} ${textColorClass} overflow-hidden flex flex-col font-sans selection:bg-white/20 relative`}>
      <div className="relative z-20 text-center pt-24 mb-[-40px] pointer-events-none">
        <h2 className={`text-5xl md:text-7xl font-black italic tracking-tighter ${textColorClass} uppercase drop-shadow-[0_0_20px_rgba(255,255,255,0.2)] flex flex-col md:block items-center gap-2`}>
          EXPLORE{' '}
          <span className={`${textColorClass}/90 drop-shadow-xl relative z-10`}>KNOWLEDGE</span>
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

        .single-line-truncate {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: block;
          width: 100%;
        }

        .readable-overlap {
          letter-spacing: -0.1em;
          text-shadow: 1px 1px 0px #fff;
        }

        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 10px; }
      `}</style>

      <main className="flex-1 flex items-center pl-[25vw] [perspective:4000px]">
        <div className={`flex w-max animate-track ${isPaused ? 'paused' : ''}`}>
          {displayItems.map((item, index) => {
            const currentCategory = CATEGORY_COLOR_MAP[item.category] || CATEGORY_COLOR_MAP.os;

            return (
              <div
                key={index}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onClick={() => setSelected(item)}
                className="group relative w-[360px] h-[260px] shrink-0 -ml-20 transition-all duration-700
                           [transform-style:preserve-3d]
                           [transform:rotateY(-32deg)_rotateX(8deg)_rotateZ(6deg)]
                           hover:[transform:rotateY(-5deg)_rotateX(0deg)_rotateZ(0deg)_translateZ(200px)]
                           hover:z-[2000!important] cursor-pointer"
                style={{ zIndex: displayItems.length - index }}
              >
                {/* 1. 폴더 뒷면 */}
                <div className="absolute inset-0 rounded-2xl shadow-[40px_40px_80px_rgba(0,0,0,0.8)] border border-white/5 overflow-hidden"
                     style={{ background: `linear-gradient(145deg, ${currentCategory.darkHex}, ${currentCategory.mainHex}66)` }}>
                  <div className="absolute -top-3 left-0 w-24 h-8 rounded-t-xl border-t border-white/10" style={{ backgroundColor: currentCategory.darkHex }} />
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                </div>

                {/* 2. 내부 종이 (한 줄 유지 및 말줄임 처리) */}
                <div className="absolute inset-x-5 bottom-5 h-[240px] bg-white/[0.08] backdrop-blur-md rounded-lg shadow-2xl
                                flex flex-col items-end justify-center p-10 transition-all duration-500 ease-out
                                [transform:translateZ(25px)] group-hover:-translate-y-44 z-[2] border-b border-white/20">
                  <span className="text-white/60 text-xs font-bold uppercase mb-4 tracking-[0.3em] border-b border-white/10 pb-1">Verified Document</span>
                  <h3 className={`single-line-truncate readable-overlap ${textColorClass} text-3xl md:text-4xl font-black italic leading-none text-right transition-all group-hover:scale-105`}>
                    {item.title}
                  </h3>
                </div>

                {/* 3. 폴더 앞면 */}
                <div className="absolute inset-x-0 bottom-0 h-[180px] rounded-b-2xl [transform:translateZ(55px)] z-[3]
                                flex flex-col justify-end items-end p-10 border-t border-white/20 shadow-[-20px_-20px_40px_rgba(0,0,0,0.4)]"
                     style={{ background: `linear-gradient(to top right, ${currentCategory.mainHex}, ${currentCategory.lightHex}44)`, backdropFilter: 'blur(4px)' }}>
                  <div className="text-right w-full overflow-hidden">
                    <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-1">Index Section</p>
                    <h4 className={`single-line-truncate text-2xl md:text-3xl font-black italic leading-tight tracking-tighter drop-shadow-md ${currentCategory.colorClass}`}>
                      {currentCategory.name}
                    </h4>
                  </div>
                  <div className={`absolute top-6 left-8 font-mono text-[10px] ${textColorClass}/30 tracking-widest vertical-rl`}>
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
        <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-xl flex justify-center items-center p-6 animate-in fade-in duration-300"
             onClick={() => setSelected(null)}>
          <div className={`bg-white/[0.08] backdrop-blur-2xl ${textColorClass} w-full max-w-2xl rounded-3xl shadow-3xl overflow-hidden transform animate-in slide-in-from-bottom-12 duration-500 ease-out border border-white/10`}
               onClick={e => e.stopPropagation()}>
            <div className="h-4" style={{ backgroundColor: CATEGORY_COLOR_MAP[selected.category]?.mainHex || CATEGORY_COLOR_MAP.os.mainHex }} />
            <div className="p-20">
              <div className="flex justify-between items-start mb-12">
                <div className="space-y-2">
                  <span className={`text-xs font-black ${CATEGORY_COLOR_MAP[selected.category]?.colorClass || 'text-blue-300'} ${CATEGORY_COLOR_MAP[selected.category]?.bgClass.replace('/10', '/20') || 'bg-blue-500/20'} px-3 py-1 rounded-full uppercase tracking-widest ${CATEGORY_COLOR_MAP[selected.category]?.borderClass || 'border-blue-400/30'}`}>{CATEGORY_COLOR_MAP[selected.category]?.name || selected.category}</span>
                  <h2 className={`text-6xl md:text-8xl font-black italic tracking-tighter leading-none ${textColorClass}`}>{selected.title}</h2>
                </div>
                <button onClick={() => setSelected(null)} className="text-4xl font-light text-white/60 hover:text-white transition-transform p-2">&times;</button>
              </div>
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar border-t border-white/10 pt-10 pr-2">
                <p className="text-xl font-medium leading-[1.6] text-zinc-300">
                  {selected.desc}
                </p>
              </div>
              <div className="mt-12 flex justify-between items-center text-[10px] font-bold text-gray-300 tracking-[0.2em] uppercase">
                <span>Access Granted: 2026-01-21</span>
                <span>Archive Security: High</span>
                <button
                  onClick={() => navigate('/study/post/' + selected.id)}
                  className="ml-4 px-6 py-3 bg-white text-black hover:bg-zinc-200 font-black rounded-full transition-all hover:scale-105 active:scale-95"
                >
                  이동하기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-white/20 text-[10px] font-black tracking-[0.3em] uppercase animate-pulse pointer-events-none">
        Click Folder to Open
      </div>
    </div>
  );
};

export default Premium3DArchive;