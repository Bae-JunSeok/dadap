import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FolderOpen, Heart, MessageSquare, ChevronRight, User 
} from 'lucide-react'; 

const MENU_ITEMS = [
  { id: 'portfolio', icon: <FolderOpen size={18} />, label: "나의 포트폴리오" },
  { id: 'likes', icon: <Heart size={18} />, label: "좋아하는 글", color: "text-rose-500" },
  { id: 'posts', icon: <MessageSquare size={18} />, label: "내가 쓴 글" },
];

const CONTENT_SECTIONS = [
  { 
    id: 'ai', 
    title: "AI 면접 로그", 
    description: "최근 진행한 인공지능 면접 데이터입니다.", 
    path: "/mypage/ai-log" 
  },
  { 
    id: 'cs', 
    title: "CS 면접 로그", 
    description: "컴퓨터 사이언스 지식 테스트 기록입니다.",
    path: "/mypage/cs-log" 
  },
  { 
    id: 'saved', 
    title: "저장된 문제", 
    description: "복습을 위해 북마크한 문제 리스트입니다.",
    path: "/mypage/saved"
  },
];

const MyPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSectionClick = (path: string) => {
    if (path) {
      navigate(path);
    }
  };

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-[#050505] text-white font-sans overflow-hidden pt-24">
      {/* Background Effects */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none -translate-x-1/3 translate-y-1/3" />
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      <div className="relative z-10 flex flex-1 w-full max-w-7xl mx-auto p-8 gap-8">
        
        {/* Left Sidebar */}
        <aside className="w-80 flex flex-col border border-white/10 rounded-3xl p-8 bg-white/[0.02] backdrop-blur-md shrink-0 h-fit sticky top-32">
          <div className="flex flex-col items-center mb-12">
            <div className="w-32 h-32 rounded-full p-1 border border-white/10 mb-6 relative group cursor-pointer">
              <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <img src="/images/cat_mascot.png" alt="Profile" className="w-full h-full object-contain rounded-full bg-zinc-900 relative z-10" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-black italic text-white tracking-tighter uppercase mb-1">Choi Jae Gak</h2>
              <p className="text-xs text-zinc-500 font-bold tracking-[0.2em] uppercase">Senior Developer</p>
            </div>
          </div>

          <nav className="w-full space-y-2 mb-8">
            {MENU_ITEMS.map((item) => (
              <ProfileMenuItem key={item.id} {...item} />
            ))}
          </nav>

          <div className="mt-auto pt-8 border-t border-white/5">
            {/* ✅ onClick 이벤트 추가하여 설정 페이지로 이동 */}
            <ProfileMenuItem 
              icon={<User size={18} />} 
              label="ACCOUNT SETTINGS" 
              onClick={() => navigate('/mypage/settings')} 
            />
          </div>
        </aside>

        {/* Right Content Area */}
        <main className="flex-1 flex flex-col gap-6">
          <div className="p-10 border border-white/10 rounded-3xl bg-white/[0.02] backdrop-blur-md min-h-full">
            <h3 className="text-xs font-bold text-zinc-500 tracking-[0.2em] uppercase mb-8">Dashboard Overview</h3>
            
            <div className="space-y-4">
              {CONTENT_SECTIONS.map((section) => (
                <ContentSection 
                  key={section.id} 
                  {...section} 
                  onClick={() => handleSectionClick(section.path)} 
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

/* Sub Components */
interface ProfileMenuItemProps {
  icon: React.ReactNode;
  label: string;
  color?: string;
  onClick?: () => void; // ✅ onClick 타입 추가
}

const ProfileMenuItem: React.FC<ProfileMenuItemProps> = ({ icon, label, color = "text-zinc-400", onClick }) => (
  <button 
    onClick={onClick} 
    className="flex items-center gap-4 w-full p-4 rounded-xl transition-all group hover:bg-white/[0.05] border border-transparent hover:border-white/5"
  >
    <span className={`${color} group-hover:text-indigo-400 transition-colors`}>{icon}</span>
    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 group-hover:text-white transition-colors">
      {label}
    </span>
  </button>
);

const ContentSection: React.FC<{ title: string; description: string; onClick?: () => void }> = ({ title, description, onClick }) => (
  <section 
    onClick={onClick} 
    className="group relative p-8 border border-white/5 rounded-2xl bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/10 transition-all cursor-pointer overflow-hidden"
  >
    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/0 to-indigo-500/0 opacity-0 group-hover:opacity-5 group-hover:via-indigo-500/10 transition-opacity duration-500 pointer-events-none" />
    
    <div className="relative z-10 flex justify-between items-center">
      <div>
        <h3 className="text-2xl font-black italic tracking-tighter text-zinc-300 group-hover:text-white transition-colors mb-2 uppercase">
          {title}
        </h3>
        <p className="text-sm text-zinc-500 font-medium group-hover:text-zinc-400 transition-colors">
          {description}
        </p>
      </div>
      <div className="w-12 h-12 rounded-full border border-white/5 flex items-center justify-center bg-white/[0.02] group-hover:bg-indigo-600 group-hover:border-indigo-500 group-hover:text-white transition-all text-zinc-600">
        <ChevronRight size={20} />
      </div>
    </div>
  </section>
);

export default MyPage;