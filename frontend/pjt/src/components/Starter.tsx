import React from 'react';

const STYLES = {
  container: "relative flex flex-col items-center justify-center w-full min-h-screen p-6 bg-black text-white font-sans overflow-hidden",
  cardWrapper: "relative z-10 grid w-full max-w-6xl grid-cols-1 gap-8 md:grid-cols-3",
  cardBase: "group relative flex flex-col items-start justify-between p-8 h-[420px] transition-all duration-500 rounded-[2.5rem] hover:scale-[1.02] overflow-hidden",
};

const CARD_DATA = [
  {
    id: 'docs',
    title: <>경험<br/>면접</>,
    desc: '자소서/포폴 기반 맞춤 질문',
    action: '서류기반 AI 면접',
    image: '/images/char_docs.png',
    gradient: 'from-[#3B82F6] via-[#2563EB] to-[#1D4ED8]',
    shadow: 'shadow-[0_20px_50px_rgba(59,130,246,0.2)]',
    hoverRotate: 'hover:-rotate-1',
    textColor: 'text-white',
    subColor: 'text-blue-100',
  },
  {
    id: 'cs',
    title: <>IT<br/>기술면접</>,
    desc: '필수 CS 및 기술 면접 대비',
    action: 'CS기반 AI 면접',
    image: '/images/char_cs.png',
    gradient: 'from-[#FBBF24] via-[#F59E0B] to-[#D97706]',
    shadow: 'shadow-[0_20px_50px_rgba(251,191,36,0.2)]',
    hoverRotate: 'hover:rotate-1',
    textColor: 'text-amber-950',
    subColor: 'text-amber-900/80',
  },
  {
    id: 'study',
    title: <>학습<br/>아카이브</>,
    desc: '검증된 모범 답안 가이드',
    action: '학습하기',
    image: '/images/char_study.png',
    gradient: 'from-[#EC4899] via-[#DB2777] to-[#BE185D]',
    shadow: 'shadow-[0_20px_50px_rgba(236,72,153,0.2)]',
    hoverRotate: 'hover:-rotate-1',
    textColor: 'text-white',
    subColor: 'text-pink-100',
  }
];

const Starter = () => {
  const handleAction = (task: string) => {
    alert(`${task} 기능을 시작합니다!`);
  };

  return (
    <section className={STYLES.container}>
      {/* Header Section */}
      <header className="relative z-10 mb-16 text-center">
        <h1 className="mb-4 text-5xl font-extrabold tracking-tight md:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
          START INTERVIEW
        </h1>
        <p className="text-xl font-medium text-gray-400">
          나만의 페이스로 완성하는 면접 대비
        </p>
      </header>

      {/* Interview Category Cards */}
      <div className={STYLES.cardWrapper}>
        {CARD_DATA.map((card) => (
          <button
            key={card.id}
            onClick={() => handleAction(card.action)}
            className={`${STYLES.cardBase} bg-gradient-to-br ${card.gradient} ${card.shadow} ${card.hoverRotate}`}
          >
            {/* Glossy Overlay Effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <img 
              src={card.image} 
              alt={card.id} 
              className="absolute top-6 right-6 w-64 h-64 object-contain transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-[0_15px_15px_rgba(0,0,0,0.3)] z-10" 
            />
            
            <div className="relative z-20 text-left mt-auto">
              <h2 className={`mb-2 text-3xl font-black leading-tight drop-shadow-sm ${card.textColor}`}>
                {card.title}
              </h2>
              <p className={`font-medium text-lg ${card.subColor}`}>
                {card.desc}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export default Starter;