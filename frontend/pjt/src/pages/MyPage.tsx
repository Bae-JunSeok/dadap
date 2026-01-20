import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FolderOpen, Heart, MessageSquare, ChevronRight, User 
} from 'lucide-react'; 

// 전역 컴포넌트 임포트
import MainSlider from '../components/MainSlider';
import GlobalNavigation from '../components/GlobalNavigation';
import ChatBot from '../components/ChatBot';

// 데이터 상수화
const MENU_ITEMS = [
  { id: 'portfolio', icon: <FolderOpen size={18} />, label: "나의 포트폴리오" },
  { id: 'likes', icon: <Heart size={18} />, label: "좋아하는 글", color: "text-rose-500" },
  { id: 'posts', icon: <MessageSquare size={18} />, label: "내가 쓴 글" },
];

const CONTENT_SECTIONS = [
  { id: 'ai', title: "AI 면접 로그", description: "최근 진행한 인공지능 면접 데이터입니다." },
  { id: 'cs', title: "CS 면접 로그", description: "컴퓨터 사이언스 지식 테스트 기록입니다." },
  { id: 'saved', title: "저장된 문제", description: "복습을 위해 북마크한 문제 리스트입니다." },
];

const MyPage: React.FC = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState<boolean>(false); // 사이드바 상태 추가

  return (
    <div className="flex flex-col w-full h-screen bg-black text-white font-sans overflow-hidden">
      
      {/* 1. 사이드바 및 전역 내비게이션 통합 */}
      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />
      <GlobalNavigation isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 2. 상단 헤더 영역: 고정 내비게이션 높이만큼 공간 확보 */}
      <header className="w-full h-24 shrink-0 border-b border-white/5" />

      {/* 3. 메인 콘텐츠 영역 */}
      <div className="flex flex-1 p-10 gap-10 overflow-hidden relative">
        
        {/* 좌측: 프로필 사이드바 */}
        <aside className="w-72 flex flex-col border border-white/10 rounded-[1.5rem] p-8 bg-white/[0.03] shrink-0 shadow-xl">
          <div className="flex flex-col items-center mb-10">
            <div className="w-32 h-32 rounded-full border-2 border-white/10 overflow-hidden mb-5 bg-zinc-900 flex items-center justify-center">
              <img src="/images/cat_mascot.png" alt="Profile" className="w-24 h-24 object-contain" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-black italic">최재각</h2>
              <p className="text-[10px] text-zinc-500 font-bold tracking-[0.2em] uppercase mt-1">Choi Jae Gak</p>
            </div>
          </div>

          <nav className="w-full space-y-2">
            {MENU_ITEMS.map((item) => (
              <ProfileMenuItem key={item.id} {...item} />
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-white/5">
            <ProfileMenuItem icon={<User size={18} />} label="정보 수정" />
          </div>
        </aside>

        {/* 우측: 섹션 리스트 */}
        <main className="flex-1 border border-white/10 rounded-[1.5rem] p-12 space-y-10 overflow-y-auto scrollbar-hide bg-white/[0.01]">
          {CONTENT_SECTIONS.map((section) => (
            <ContentSection key={section.id} {...section} />
          ))}
        </main>
      </div>

      <ChatBot />

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

/* 하위 컴포넌트 */
interface ProfileMenuItemProps {
  icon: React.ReactNode;
  label: string;
  color?: string;
}

const ProfileMenuItem: React.FC<ProfileMenuItemProps> = ({ icon, label, color = "text-white" }) => (
  <button className="flex items-center gap-4 w-full hover:bg-white/5 p-3 rounded-xl transition-all group">
    <span className="text-zinc-500 group-hover:text-white transition-colors">{icon}</span>
    <span className={`text-sm font-bold ${color} opacity-70 group-hover:opacity-100 transition-all`}>
      {label}
    </span>
  </button>
);

const ContentSection: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <section className="group cursor-pointer border-b border-white/5 pb-8 last:border-0 transition-all hover:pl-2">
    <div className="flex justify-between items-center">
      <div>
        <h3 className="text-2xl font-black mb-1 tracking-tight group-hover:text-zinc-300 transition-all italic uppercase">
          {title}
        </h3>
        <p className="text-xs text-zinc-500 font-medium">{description}</p>
      </div>
      <ChevronRight className="text-zinc-800 group-hover:text-white transition-all" size={24} />
    </div>
  </section>
);

export default MyPage;