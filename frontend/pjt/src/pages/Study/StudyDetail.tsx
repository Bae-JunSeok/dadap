import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, Bookmark, ArrowLeft, Code, Database, Server, Wind, Eye } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// ★ [수정됨] StudyPost 앞에 'type'을 붙여야 에러가 사라집니다!
import { useSelector } from 'react-redux';
import { selectAllPosts, type StudyPost } from '../../redux/slices/studySlice';

// 아이콘 매핑
const icons: { [key: string]: React.ElementType } = {
  Code,
  Database,
  Server,
  Wind,
};

const StudyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Redux에서 모든 게시글 가져오기
  const posts = useSelector(selectAllPosts);
  
  // URL의 id와 일치하는 게시글 찾기
  const post = posts.find((p: StudyPost) => p.id === Number(id));

  // 아이콘 선택
  const getIcon = (category: string) => {
    switch (category) {
        case 'DB': return Database;
        case 'BE': case 'OS': return Server;
        case 'NW': return Wind;
        default: return Code;
    }
  };

  const IconComponent = post ? getIcon(post.category) : Code;

  // Markdown 커스텀 컴포넌트
  const MarkdownComponents = {
    h3: ({...props}: any) => <h3 className="text-2xl font-bold text-white mt-12 mb-4 border-b border-zinc-800 pb-3" {...props} />,
    p: ({...props}: any) => <p className="text-lg text-zinc-300 leading-relaxed my-6" {...props} />,
    ul: ({...props}: any) => <ul className="list-disc list-inside my-6 pl-4 space-y-3" {...props} />,
    ol: ({...props}: any) => <ol className="list-decimal list-inside my-6 pl-4 space-y-3" {...props} />,
    li: ({...props}: any) => <li className="text-lg text-zinc-300 leading-relaxed" {...props} />,
    blockquote: ({...props}: any) => <blockquote className="border-l-4 border-indigo-500 bg-zinc-800/50 p-4 my-8 text-lg text-zinc-400 italic" {...props} />,
    code({node, inline, className, children, ...props}: any) {
      const match = /language-(\w+)/.exec(className || '')
      return !inline && match ? (
        <div className="my-8 rounded-lg overflow-hidden bg-[#0d1117] border border-zinc-800">
           <div className="px-4 py-2 bg-zinc-800 text-xs text-zinc-400 font-mono flex justify-between items-center">
             <span>{match[1]}</span>
             <button onClick={() => navigator.clipboard.writeText(String(children))} className="text-xs font-semibold hover:text-white transition-colors">Copy</button>
            </div>
          <SyntaxHighlighter
            style={atomDark}
            language={match[1]}
            PreTag="div"
            customStyle={{ margin: 0, padding: '1.5rem', backgroundColor: 'transparent' }}
            showLineNumbers={true}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        </div>
      ) : (
        <code className="text-amber-400 bg-zinc-800/80 rounded px-1.5 py-1 text-sm font-mono" {...props}>
          {children}
        </code>
      )
    }
  }

  // 게시물을 찾지 못했을 때
  if (!post) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] flex-col gap-4">
        <p className="text-xl text-zinc-400">게시물을 찾을 수 없습니다.</p>
        <button 
            onClick={() => navigate('/study')}
            className="text-indigo-400 hover:text-indigo-300 underline"
        >
            목록으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] font-sans text-white">
      <div className="relative z-10 max-w-4xl mx-auto pt-40 pb-20 px-4">
        <header className="mb-10">
          <button 
            onClick={() => navigate('/study')} 
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 group text-sm font-semibold"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            목록으로 돌아가기
          </button>
          
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-300 text-xs font-bold rounded-full border border-indigo-500/30 uppercase tracking-wider">
              <IconComponent size={12} className="inline mr-1.5" />
              {post.category}
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tighter leading-tight mb-5">
            {post.title}
          </h1>

          <div className="flex items-center gap-4 text-zinc-400 border-b border-zinc-800 pb-8">
            {/* 이미지 경로는 public 폴더에 실제 파일이 있어야 보입니다 */}
            <img src="/images/cat_logo.png" alt="Author" className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700" />
            <span className="text-sm font-semibold text-zinc-300">{post.author}</span>
            <span className="text-sm">{post.date}</span>
          </div>
        </header>

        <main className="bg-transparent">
            {post.content ? (
                <ReactMarkdown components={MarkdownComponents as any}>
                    {post.content}
                </ReactMarkdown>
            ) : (
                <p className="text-zinc-500">내용을 불러오는 중입니다...</p>
            )}
        </main>

        <footer className="mt-12 pt-8 border-t border-zinc-800 flex justify-end items-center gap-4">
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <MessageCircle size={16} className="group-hover:text-blue-400 transition-colors" />
              <span className="font-semibold text-sm">{post.comments}</span>
            </button>
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <Eye size={16} className="group-hover:text-rose-400 transition-colors" />
              <span className="font-semibold text-sm">{post.views}</span>
            </button>
            <button className="p-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 rounded-lg transition-colors group">
              <Bookmark size={16} className="group-hover:text-indigo-400 transition-colors" />
            </button>
        </footer>
      </div>
    </div>
  );
};

export default StudyDetail;