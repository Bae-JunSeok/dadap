import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  MessageCircle, Heart, Bookmark, ArrowLeft, ChevronLeft, ChevronRight
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
// ...existing code...

// ==========================================
// Removed dummy data, CommunityPost type, and related logic
// Keeping only the boardsService based list retrieval logic

// ==========================================
// 2. 내부 컴포넌트
// ==========================================



import { boardsService } from '../../api/myBoardsService';
import type { BoardListItem, BoardPost } from '../../api/myBoardsService';
const CommunityItem: React.FC<{ post: BoardListItem }> = ({ post }) => {
  const navigate = useNavigate();
  // 필드 기본값 처리
  const title = post.title || '(제목 없음)';
  const authorName = post.authorName || '알 수 없음';
  const createdAt = post.createdAt ? String(post.createdAt).slice(0, 10) : '';
  const likes = typeof post.likes === 'number' ? post.likes : 0;
  return (
    <div 
      onClick={() => navigate(`/community/${post.postId}`)}
      className="group relative block bg-transparent border-b border-zinc-800/50 p-6 transition-all duration-300 hover:bg-white/[0.02] cursor-pointer"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors mb-2">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-6 text-zinc-500 text-xs font-medium mt-2 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden">
                <img src="/images/cat_logo.png" alt="user" className="w-full h-full object-cover" />
            </div>
            <span className="text-zinc-400">{authorName}</span>
          </div>
          <span className="hidden sm:block text-zinc-600">|</span>
          <span>{createdAt}</span>
          <div className="flex items-center gap-4 ml-4">
            <div className="flex items-center gap-1.5 hover:text-rose-400 transition-colors">
                <Heart size={14} /> <span>{likes}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. 메인 페이지 컴포넌트
// ==========================================

export const CommunityList: React.FC = () => {
  const [posts, setPosts] = useState<BoardListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    boardsService.getBoards()
      .then((data) => setPosts(data.posts))
      .catch(() => setError('게시글을 불러오지 못했습니다.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#050505] pb-20 font-sans text-white overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#050505] bg-[radial-gradient(#1E1E1E_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto pt-48 px-6">
        <div className="text-center mb-16">
          <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-4">
            COMMUNITY
          </h1>
          <p className="text-zinc-400 font-bold tracking-[0.2em] uppercase text-sm">
            Developers Knowledge Archive
          </p>
        </div>

        {/* 글쓰기 버튼 추가 */}
        <div className="flex justify-end mb-6">
          <button
            className="px-6 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow transition-colors"
            onClick={() => navigate('/community/create')}
          >
            글쓰기
          </button>
        </div>

        <main className="border-t border-zinc-800/50">
          {loading ? (
            <div className="text-center py-20 border-b border-zinc-800/50">
              <p className="text-zinc-500">로딩 중...</p>
            </div>
          ) : error ? (
            <div className="text-center py-20 border-b border-zinc-800/50">
              <p className="text-zinc-500">{error}</p>
            </div>
          ) : Array.isArray(posts) && posts.length > 0 ? (
            // posts가 배열일 때 무조건 렌더링 (key는 postId 없으면 idx)
            posts.map((post, idx) => <CommunityItem key={post?.postId ?? idx} post={post} />)
          ) : (
            <div className="text-center py-20 border-b border-zinc-800/50">
              <p className="text-zinc-500">게시글이 없습니다.</p>
            </div>
          )}
        </main>

        <footer className="flex justify-center items-center gap-3 mt-16 pb-16">
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white transition-all"><ChevronLeft size={18} /></button>
          {[1].map(num => (
            <button key={num} className={`w-10 h-10 rounded-lg font-bold text-sm transition-colors ${num === 1 ? 'bg-indigo-600 text-white border border-indigo-500' : 'bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white'}`}>{num}</button>
          ))}
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white transition-all"><ChevronRight size={18} /></button>
        </footer>
      </div>
    </div>
  );
};

export const CommunityDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = React.useState<BoardPost | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!id) return;
    boardsService.getBoard(Number(id))
      .then(setPost)
      .catch(() => setError('게시물을 불러오지 못했습니다.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#0A0A0A] text-white">
        <p className="text-xl text-zinc-400 mb-4">로딩 중...</p>
      </div>
    );
  }
  if (error || !post) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#0A0A0A] text-white">
        <p className="text-xl text-zinc-400 mb-4">{error || '게시물을 찾을 수 없습니다.'}</p>
        <button onClick={() => navigate(-1)} className="text-indigo-400 hover:underline">돌아가기</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] font-sans text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#050505] bg-[radial-gradient(#1E1E1E_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto pt-48 pb-20 px-4">
        <header className="mb-10">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 group text-sm font-semibold">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            목록으로 돌아가기
          </button>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tighter leading-tight mb-5">{post.title}</h1>
          <div className="flex items-center gap-4 text-zinc-400 border-b border-zinc-800 pb-8">
            <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden">
                <img src="/images/cat_logo.png" alt="Author" className="w-full h-full object-cover" />
            </div>
            <span className="text-sm font-semibold text-zinc-300">{post.authorName}</span>
            <span className="text-sm">{post.createdAt?.slice(0, 10)}</span>
          </div>
        </header>

        <main className="bg-transparent min-h-[300px]">
            <ReactMarkdown components={{
              h3: (props) => <h3 className="text-2xl font-bold text-white mt-12 mb-4 border-b border-zinc-800 pb-3" {...props} />,
              p: (props) => <p className="text-lg text-zinc-300 leading-relaxed my-6" {...props} />,
              ul: (props) => <ul className="list-disc list-inside my-6 pl-4 space-y-3" {...props} />,
              code(props) {
                const { inline, className, children, ...rest } = props as any;
                const match = /language-(\w+)/.exec(className || '');
                return !inline && match ? (
                  <div className="my-8 rounded-lg overflow-hidden bg-[#0d1117] border border-zinc-800">
                    <div className="px-4 py-2 bg-zinc-800 text-xs text-zinc-400 font-mono flex justify-between items-center">
                      <span>{match[1]}</span>
                      <button onClick={() => navigator.clipboard.writeText(String(children))} className="text-xs font-semibold hover:text-white transition-colors">Copy</button>
                    </div>
                    <SyntaxHighlighter style={atomDark} language={match[1]} PreTag="div" customStyle={{ margin: 0, padding: '1.5rem', backgroundColor: 'transparent' }} showLineNumbers={true}>
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  </div>
                ) : (
                  <code className="text-amber-400 bg-zinc-800/80 rounded px-1.5 py-1 text-sm font-mono" {...rest}>{children}</code>
                );
              }
            }}>
              {post.content}
            </ReactMarkdown>
        </main>

        <footer className="mt-12 pt-8 border-t border-zinc-800 flex justify-end items-center gap-4">
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <MessageCircle size={16} className="group-hover:text-blue-400 transition-colors" /><span className="font-semibold text-sm">{post.comments.length}</span>
            </button>
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <Heart size={16} className="group-hover:text-rose-400 transition-colors" /><span className="font-semibold text-sm">{post.likes}</span>
            </button>
            <button className="p-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 rounded-lg transition-colors group"><Bookmark size={16} className="group-hover:text-indigo-400 transition-colors" /></button>
        </footer>
      </div>
    </div>
  );
};