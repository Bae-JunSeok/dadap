// filepath: c:\Users\SSAFY\Desktop\S14P11D203\frontend\pjt\src\pages\Study\StudyDetail.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { MessageCircle, Bookmark, ArrowLeft, Code, Database, Server, Wind, Eye, Heart, Send, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// ★ [수정됨] StudyPost 앞에 'type'을 붙여야 에러가 사라집니다!
import { useSelector, useDispatch } from 'react-redux';
import { selectAllPosts, selectCurrentCategory, type StudyPost, setPosts, toggleLike } from '../../redux/slices/studySlice';
import { interviewService } from '../../api/interviewService';
import { mockDetail } from './studyMock';
import { incrementViewCount } from './viewUtils';

const CommentSection: React.FC = () => {
  const [comments, setComments] = useState([
    { id: 1, author: '김철수', text: '좋은 정보 감사합니다! 많은 도움이 되었어요.', date: '2026.01.20' },
    { id: 2, author: '이영희', text: '이 부분 좀 더 자세히 설명해주실 수 있나요?', date: '2026.01.21' },
  ]);
  const [newComment, setNewComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setComments([...comments, {
      id: Date.now(),
      author: 'User',
      text: newComment,
      date: new Date().toISOString().split('T')[0].replace(/-/g, '.')
    }]);
    setNewComment('');
  };

  return (
    <div className="mt-8 p-6 rounded-2xl bg-zinc-900/30 border border-zinc-800/50">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <MessageCircle size={20} className="text-blue-400" />
        Comments <span className="text-zinc-500 text-sm">{comments.length}</span>
      </h3>

      <div className="space-y-6 mb-8">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 shrink-0">
              <User size={20} className="text-zinc-500" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-zinc-200 text-sm">{comment.author}</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{comment.date}</span>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed">{comment.text}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="relative">
        <input 
          type="text" 
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..." 
          className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors pr-12"
        />
        <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-500 hover:text-white transition-colors">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

const StudyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { title?: string; category?: string } | undefined;
  
  const dispatch = useDispatch();
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showComments, setShowComments] = useState(false);

  // Redux에서 모든 게시글 가져오기
  const posts = useSelector(selectAllPosts);
  const currentCategory = useSelector(selectCurrentCategory);
  
  // URL의 id와 일치하는 게시글 찾기
  const post = posts.find((p: StudyPost) => p.id === Number(id));

  // 목록으로 돌아가기 핸들러
  const handleBackToList = () => {
    // 1. location state에 카테고리가 있다면 그것을 우선 사용 (메인에서 들어온 경우)
    // 2. 없다면 Redux의 currentCategory 사용 (목록에서 들어온 경우)
    // 3. 둘 다 없다면 'all'
    const categoryToUse = locationState?.category || currentCategory || 'all';
    let target = categoryToUse.toLowerCase();
    
    // URL 매핑 로직 (CategoryBar.tsx와 동일하게)
    if (categoryToUse === 'DATA STR' || categoryToUse === 'ds') target = 'dsa';
    if (categoryToUse === 'NETWORK' || categoryToUse === 'network') target = 'nw';
    if (categoryToUse === 'backend') target = 'be';
    if (categoryToUse === 'frontend') target = 'fe';
    
    navigate(`/study/category/${target}`);
  };

  const handleToggleLike = () => {
    if (post) dispatch(toggleLike(post.id));
  };

  useEffect(() => {
    const qid = Number(id);
    if (!qid) return;

    // 상세 페이지 진입 시 조회수 증가 (로컬 스토리지)
    const newViews = incrementViewCount(qid);

    // 게시글이 없거나 content가 비어있다면 백엔드에서 상세를 가져옵니다.
    if (!post || !post.content) {
      const fetchDetail = async () => {
        try {
          setLoadingDetail(true);
          const res = await interviewService.getQuestionDetail(qid);
          const data: any = res;

          // 업데이트할 Redux posts 배열 생성
          const updatedPosts = [...posts];
          const idx = updatedPosts.findIndex(p => p.id === qid);
          const content = data.content || '';
          const modelAnswer = data.modelAnswer || '';
          
          // 제목 우선순위: API 응답 > 기존 포스트 > location state > Untitled
          const title = data.title || (post ? post.title : (locationState?.title || 'Untitled'));
          // 카테고리 우선순위: 기존 포스트 > location state > CS
          const category = post?.category || locationState?.category || 'CS';

          const newPost: StudyPost = {
            id: qid,
            title,
            category,
            author: post?.author || 'DADAP_Archive',
            date: post?.date || '',
            views: newViews,
            comments: post?.comments || 0,
            likes: post?.likes || 0,
            isLiked: post?.isLiked || false,
            content,
            modelAnswer,
          };

          if (idx >= 0) {
            updatedPosts[idx] = newPost;
          } else {
            updatedPosts.push(newPost);
          }

          dispatch(setPosts(updatedPosts));
        } catch (e: any) {
          console.error('Failed to load question detail', e);
          // 목 데이터가 있으면 우선 사용
          const mock = mockDetail(qid);
          if (mock) {
            const updatedPosts = [...posts];
            const idx = updatedPosts.findIndex(p => p.id === qid);
            const newPost: StudyPost = {
              id: qid,
              title: (mock.title as string) || (post ? post.title : 'Untitled'),
              category: 'CS',
              author: post?.author || 'Archive',
              date: post?.date || '',
              views: newViews,
              comments: post?.comments || 0,
              likes: post?.likes || 0,
              isLiked: post?.isLiked || false,
              content: (mock.content as string) || '',
              modelAnswer: mock.modelAnswer || '',
            };
            if (idx >= 0) updatedPosts[idx] = newPost; else updatedPosts.push(newPost);
            dispatch(setPosts(updatedPosts));
          } else {
            setError(e?.message || '상세를 불러오지 못했습니다.');
          }
        } finally {
          setLoadingDetail(false);
        }
      };

      fetchDetail();
    }
  }, [id, post, posts, dispatch]);

  // 아이콘 선택
  const getIcon = (category: string) => {
    switch (category?.toUpperCase()) {
        case 'DB': return Database;
        case 'BE': case 'OS': return Server;
        case 'NW': case 'NETWORK': return Wind;
        case 'FE': case 'CS': return Code;
        case 'DATA STR': return Database; // 혹은 다른 적절한 아이콘
        default: return Code;
    }
  };

  const IconComponent = getIcon(post?.category || 'CS');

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
  if (!post && loadingDetail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] flex-col gap-4">
        <p className="text-xl text-zinc-400">불러오는 중입니다...</p>
      </div>
    );
  }

  if (!post && !loadingDetail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] flex-col gap-4">
        <p className="text-xl text-zinc-400">게시물을 찾을 수 없습니다.</p>
        <button 
            onClick={handleBackToList}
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
            onClick={handleBackToList} 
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
              <>
                <div className="mb-12">
                  <h2 className="text-xl font-bold text-indigo-400 mb-4">질문 내용</h2>
                  <ReactMarkdown components={MarkdownComponents as any}>
                      {post.content}
                  </ReactMarkdown>
                </div>
                
                {post.modelAnswer && (
                  <div className="pt-8 border-t border-zinc-800">
                    <h2 className="text-xl font-bold text-emerald-400 mb-4">모범 답안</h2>
                    <ReactMarkdown components={MarkdownComponents as any}>
                        {post.modelAnswer}
                    </ReactMarkdown>
                  </div>
                )}
              </>
            ) : (
                <p className="text-zinc-500">내용을 불러오는 중입니다...</p>
            )}
        </main>

        <footer className="mt-12 pt-8 border-t border-zinc-800 flex justify-end items-center gap-4">
            <button 
              onClick={() => setShowComments(!showComments)}
              className={`flex items-center gap-2 border px-4 py-2 rounded-lg transition-all group ${
                showComments ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <MessageCircle size={16} className={showComments ? 'text-blue-400' : 'group-hover:text-blue-400'} />
              <span className="font-semibold text-sm">{post.comments}</span>
            </button>
            <button 
              onClick={handleToggleLike}
              className={`flex items-center gap-2 border px-4 py-2 rounded-lg transition-all group ${
                post.isLiked ? 'bg-rose-500/10 border-rose-500/50 text-rose-500' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <Heart size={16} className={post.isLiked ? 'fill-current text-rose-500' : 'group-hover:text-rose-500'} />
              <span className="font-semibold text-sm">{post.likes}</span>
            </button>
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <Eye size={16} className="group-hover:text-amber-400 transition-colors" />
              <span className="font-semibold text-sm">{post.views}</span>
            </button>
            <button className="p-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 rounded-lg transition-colors group">
              <Bookmark size={16} className="group-hover:text-indigo-400 transition-colors" />
            </button>
        </footer>

        {showComments && <CommentSection />}
      </div>
    </div>
  );
};

export default StudyDetail;
