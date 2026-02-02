// filepath: src/pages/Study/StudyDetail.tsx
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Bookmark, ArrowLeft, Code, Database, Server, Wind, Eye, Heart, ChevronDown, ChevronUp } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

import { useSelector, useDispatch } from 'react-redux';
import { selectAllPosts, selectCurrentCategory, type StudyPost, setPosts, toggleLike } from '../../redux/slices/studySlice';
import { interviewService } from '../../api/interviewService';
import { mockDetail } from './studyMock';
import { incrementViewCount } from './viewUtils';

const StudyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  // 받아오는 state에 page가 포함되어 있습니다.
  const locationState = location.state as { title?: string; category?: string; page?: number } | undefined;
  
  const dispatch = useDispatch();
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [scrapLoading, setScrapLoading] = useState(false);
  const [isScrapped, setIsScrapped] = useState(false);
  const [showFollowUps, setShowFollowUps] = useState(false);
  const initRef = useRef(false);

  // Redux에서 모든 게시글 가져오기
  const posts = useSelector(selectAllPosts);
  const currentCategory = useSelector(selectCurrentCategory);
  
  // URL의 id와 일치하는 게시글 찾기
  const post = posts.find((p: StudyPost) => p.id === Number(id));

  // 목록으로 돌아가기 핸들러
  const handleBackToList = () => {
    // 백엔드에서 받은 카테고리 값을 그대로 사용 (소문자 변환만)
    const categoryToUse = locationState?.category || currentCategory || 'all';
    const target = String(categoryToUse).toLowerCase();
    // page가 0일 수 있으므로 '??' 사용
    const page = locationState?.page ?? 0;
    navigate(`/study/category/${target}?page=${page}`);
  };

  const handleToggleLike = async () => {
    if (!post) return;
    const newLiked = !post.isLiked;
    // Update redux state for immediate UI
    dispatch(toggleLike(post.id));

    // Persist liked post to localStorage for MyPage
    try {
      const likedPost = {
        id: post.id,
        type: 'study' as const,
        title: post.title,
        author: post.author,
        date: post.date,
        likes: newLiked ? (post.likes + 1) : (post.likes - 1),
      };
      if (newLiked) {
        const { addLikedPost } = await import('../../utils/myPageStore');
        addLikedPost(likedPost);
      } else {
        const { removeLikedPost } = await import('../../utils/myPageStore');
        removeLikedPost(post.id, 'study');
      }
    } catch (e) {
      console.error('Failed persisting liked post to localStorage', e);
    }
  };

  // Initialize scrap/like state from localStorage once the post is available in Redux
  useEffect(() => {
    const qid = Number(id);
    if (!qid) return;
    if (initRef.current) return;

    (async () => {
      try {
        const { getSavedProblems, getLikedPosts } = await import('../../utils/myPageStore');
        // saved state can be set immediately
        try {
          const saved = getSavedProblems().some(s => Number(s.id) === qid);
          setIsScrapped(Boolean(saved));
        } catch (e) { console.error('init saved check failed', e); }

        // For liked state, wait until the post exists in Redux posts, then update Redux
        const existing = posts.find(p => p.id === qid);
        if (existing) {
          try {
            const liked = getLikedPosts().some(l => Number(l.id) === qid && l.type === 'study');
            if (liked && !existing.isLiked) {
              const updated = posts.map(p => p.id === qid ? { ...p, isLiked: true, likes: (p.likes || 0) + 1 } : p);
              dispatch(setPosts(updated));
            }
          } catch (e) { console.error('init liked check failed', e); }

          initRef.current = true;
        }
      } catch (e) {
        console.error('failed to init mypage state', e);
        initRef.current = true;
      }
    })();
  }, [id, posts, dispatch]);

  // Listen for myPage storage updates so UI inside this page updates when user unlikes/unsaves elsewhere
  useEffect(() => {
    const savedHandler = async () => {
      const qid = Number(id);
      if (!qid) return;
      try {
        const { getSavedProblems } = await import('../../utils/myPageStore');
        const saved = getSavedProblems().some(s => Number(s.id) === qid);
        setIsScrapped(Boolean(saved));
      } catch (e) { console.error('savedUpdated handler failed', e); }
    };

    const likedHandler = async () => {
      const qid = Number(id);
      if (!qid) return;
      try {
        const { getLikedPosts } = await import('../../utils/myPageStore');
        const liked = getLikedPosts().some(l => Number(l.id) === qid && l.type === 'study');
        const existing = posts.find(p => p.id === qid);
        if (existing) {
          // Only sync the isLiked boolean here. Numeric like counts are managed
          // by Redux actions (toggleLike) to avoid double-applying increments.
          if (existing.isLiked !== Boolean(liked)) {
            const updated = posts.map(p => p.id === qid ? { ...p, isLiked: Boolean(liked) } : p);
            dispatch(setPosts(updated));
          }
        }
      } catch (e) { console.error('likedUpdated handler failed', e); }
    };

    window.addEventListener('myPage:savedUpdated', savedHandler as EventListener);
    window.addEventListener('myPage:likedUpdated', likedHandler as EventListener);
    return () => {
      window.removeEventListener('myPage:savedUpdated', savedHandler as EventListener);
      window.removeEventListener('myPage:likedUpdated', likedHandler as EventListener);
    };
  }, [id, posts, dispatch]);

  useEffect(() => {
    const qid = Number(id);
    if (!qid) return;

    // 게시글이 없거나 content가 비어있다면 백엔드에서 상세를 가져옵니다.
    if (!post || !post.content) {
      // 로컬 스토리지 조회수 증가 (백엔드 연동 전 임시 사용)
      // Use sessionStorage guard to avoid double increments caused by React StrictMode remounts
      const sessionKey = `study_viewed_once_${qid}`;
      let localViews = 0;
      try {
        // window-level guard (fast, survives StrictMode remounts within same page)
        try {
          const w = window as any;
          if (!w.__studyViewedSet) w.__studyViewedSet = new Set<number>();
          if (w.__studyViewedSet.has(qid)) {
            const stored = localStorage.getItem(`study_views_${qid}`);
            localViews = stored ? Number(stored) : 0;
          } else {
            w.__studyViewedSet.add(qid);
            const already = sessionStorage.getItem(sessionKey);
            if (!already) {
              try { sessionStorage.setItem(sessionKey, '1'); } catch (e) {}
              console.debug('[StudyDetail] incrementing view for', qid);
              localViews = incrementViewCount(qid);
            } else {
              const stored = localStorage.getItem(`study_views_${qid}`);
              localViews = stored ? Number(stored) : 0;
            }
          }
        } catch (e) {
          // if window access throws, fall back
          const already = sessionStorage.getItem(sessionKey);
          if (!already) {
            try { sessionStorage.setItem(sessionKey, '1'); } catch (e) {}
            localViews = incrementViewCount(qid);
          } else {
            const stored = localStorage.getItem(`study_views_${qid}`);
            localViews = stored ? Number(stored) : 0;
          }
        }
      } catch (e) {
        // fallback if sessionStorage unavailable
        localViews = incrementViewCount(qid);
      }

      const fetchDetail = async () => {
        // 전역 fetch 중복 방지: 같은 질문에 대해 동시에 여러 네트워크 요청이 가지 않도록 함
        try {
          const w = window as any;
          if (!w.__studyDetailFetching) w.__studyDetailFetching = new Set<number>();
          if (w.__studyDetailFetching.has(qid)) {
            console.debug('[StudyDetail] fetch already in progress for', qid);
            return;
          }
          w.__studyDetailFetching.add(qid);
        } catch (e) {}

        try {
          setLoadingDetail(true);
          const res = await interviewService.getQuestionDetail(qid);
          const data: any = res;
          // determine scrap state from backend response if provided
          const scrapFlag = data?.scrapExists ?? data?.isScraped ?? data?.scrapped ?? false;
          setIsScrapped(Boolean(scrapFlag));
          
          console.log("API Response Data:", data); 

          const updatedPosts = [...posts];
          const idx = updatedPosts.findIndex(p => p.id === qid);
          
          const content = data.content || '';
          const modelAnswer = data.modelAnswer || '';
          
          // API 응답에 title이 없으면 content를 제목으로 사용
          const fetchedTitle = data.title || data.content; 
          
          const title = fetchedTitle || (post ? post.title : (locationState?.title || 'Untitled'));
          const category = post?.category || locationState?.category || 'CS';

          // [수정 2] 조회수(Views) 처리 로직
          // 백엔드 데이터(data.views)가 있으면 우선 사용하고, 없으면 로컬 카운트(localViews) 사용
          const finalViews = (data.views !== undefined && data.views !== null) 
                             ? data.views 
                             : localViews;

          // 콘솔에 최종 조회수 출력
          try { console.debug('[StudyDetail] final views for', qid, '=>', finalViews); } catch (e) {}

          const newPost: StudyPost = {
            id: qid,
            title,
            category,
            author: post?.author || 'DADAP_Archive',
            date: post?.date || new Date().toISOString().split('T')[0],
            views: finalViews, // 수정된 조회수 적용
            comments: post?.comments || 0,
            likes: post?.likes || 0,
            isLiked: post?.isLiked || false,
            content,
            modelAnswer,
            followUpQuestions: data.followUpQuestions || [],
          };

          // Apply local persisted saved/liked overrides so UI reflects localStorage on refresh
          try {
            const { getSavedProblems, getLikedPosts } = await import('../../utils/myPageStore');
            try {
              const saved = getSavedProblems().some(s => Number(s.id) === qid);
              // prefer backend scrapFlag but fallback to local saved
              if (saved) setIsScrapped(true);
            } catch (e) { console.error('apply local saved check failed', e); }

            try {
              const liked = getLikedPosts().some(l => Number(l.id) === qid && l.type === 'study');
              if (liked && !newPost.isLiked) {
                newPost.isLiked = true;
                newPost.likes = (newPost.likes || 0) + 1;
              }
            } catch (e) { console.error('apply local liked check failed', e); }
          } catch (e) {
            console.error('failed to apply local mypage overrides', e);
          }

          if (idx >= 0) {
            updatedPosts[idx] = newPost;
          } else {
            updatedPosts.push(newPost);
          }

          dispatch(setPosts(updatedPosts));
        } catch (e: any) {
           console.error("Failed to fetch detail", e);
        } finally {
          try {
            const w = window as any;
            if (w.__studyDetailFetching) w.__studyDetailFetching.delete(qid);
          } catch (e) {}
          setLoadingDetail(false);
        }
      };

      fetchDetail();
    }
  }, [id, post, posts, dispatch, locationState]); 

  // id가 변경될 때(다른 게시물로 이동할 때) 항상 맨 위로 스크롤합니다.
  React.useEffect(() => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    } catch (e) {
      // 안전하게 실패 무시
      try { window.scrollTo(0, 0); } catch (err) {}
    }
  }, [id]);

  // 아이콘 선택 (백엔드 값 기준, 최소 매핑)
  const getIcon = (category: string) => {
    switch (category?.toUpperCase()) {
      case 'DB': return Database;
      case 'BE': return Server;
      case 'OS': return Server;
      case 'NETWORK': return Wind;
      case 'FE': return Code;
      case 'DSA': return Database;
      default: return Code;
    }
  };
  const IconComponent = getIcon(post?.category || 'CS');

  // Markdown 커스텀 컴포넌트
  const MarkdownComponents = {
    h3: ({node, ...props}: any) => <h3 className="text-2xl font-bold text-white mt-12 mb-4 border-b border-zinc-800 pb-3" {...props} />,
    p: ({node, ...props}: any) => <p className="text-lg text-zinc-300 leading-relaxed my-6" {...props} />,
    ul: ({node, ...props}: any) => <ul className="list-disc list-inside my-6 pl-4 space-y-3" {...props} />,
    ol: ({node, ...props}: any) => <ol className="list-decimal list-inside my-6 pl-4 space-y-3" {...props} />,
    li: ({node, ...props}: any) => <li className="text-lg text-zinc-300 leading-relaxed" {...props} />,
    blockquote: ({node, ...props}: any) => <blockquote className="border-l-4 border-indigo-500 bg-zinc-800/50 p-4 my-8 text-lg text-zinc-400 italic" {...props} />,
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
              {/* 카테고리 표기: 백엔드 값 그대로, DSA/DS/DATA STR만 DSA로 표기 */}
              {(() => {
                const cat = post.category?.toUpperCase();
                if (cat === 'DSA' || cat === 'DS' || cat === 'DATA STR') return 'DSA';
                return cat;
              })()}
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tighter leading-tight mb-5">
            {post.title}
          </h1>

          <div className="flex items-center gap-4 text-zinc-400 border-b border-zinc-800 pb-8">
            <img src="/images/cat_logo.png" alt="Author" className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700" />
            <span className="text-sm font-semibold text-zinc-300">{post.author}</span>
            <span className="text-sm">{post.date}</span>
            <div className="ml-auto flex items-center gap-3">
              <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 px-3 py-1 rounded-lg">
                <Eye size={16} className="text-amber-400" />
                <span className="text-sm font-semibold text-zinc-300">{post.views}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="bg-transparent">
            {post.content ? (
              <>
                {post.modelAnswer && (
                  <div className="border-zinc-800">
                    <h2 className="text-xl font-bold text-emerald-400 mb-4">모범 답안</h2>
                    <ReactMarkdown components={MarkdownComponents as any}>
                        {post.modelAnswer}
                    </ReactMarkdown>
                  </div>
                )}
                {post.followUpQuestions && post.followUpQuestions.length > 0 && (
                  <div className="mt-8 border-t border-zinc-800 pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-indigo-300 flex items-center gap-3">
                        <span>후속 질문</span>
                        <button
                          onClick={() => setShowFollowUps((s) => !s)}
                          className="p-1 rounded-md bg-zinc-900/30 hover:bg-zinc-900/50 transition-colors flex items-center justify-center"
                          aria-expanded={showFollowUps}
                          aria-controls="followup-list"
                          title={showFollowUps ? '후속 질문 숨기기' : `후속 질문 보기 (${post.followUpQuestions.length})`}
                        >
                          {showFollowUps ? <ChevronUp size={18} className="text-indigo-200" /> : <ChevronDown size={18} className="text-indigo-200" />}
                        </button>
                      </h3>
                      <div />
                    </div>

                    <div id="followup-list" className={`${showFollowUps ? 'block' : 'hidden'}`}>
                      <div className="space-y-6">
                        {post.followUpQuestions.map((f) => (
                          <div
                            key={f.questionId}
                            role="button"
                            tabIndex={0}
                            onClick={() => navigate(`/study/post/${f.questionId}`, { state: { title: f.content, category: post.category, page: 0 } })}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate(`/study/post/${f.questionId}`, { state: { title: f.content, category: post.category, page: 0 } }); }}
                            className="bg-zinc-900/40 border border-zinc-800 rounded-lg p-4 cursor-pointer hover:shadow-lg hover:border-indigo-500 transition-all"
                          >
                            <p className="text-md text-zinc-200 font-semibold mb-2">{f.content}</p>
                            {f.modelAnswer && (
                              <div className="text-sm text-zinc-400">
                                <strong className="text-emerald-400">모범 답안: </strong>
                                <span>{f.modelAnswer}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
                <p className="text-zinc-500">내용을 불러오는 중입니다...</p>
            )}
        </main>

        <footer className="mt-12 pt-8 border-t border-zinc-800 flex justify-end items-center gap-4">
            <button 
              onClick={handleToggleLike}
              className={`flex items-center gap-2 border px-4 py-2 rounded-lg transition-all group ${
                post.isLiked ? 'bg-rose-500/10 border-rose-500/50 text-rose-500' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <Heart size={16} className={post.isLiked ? 'fill-current text-rose-500' : 'group-hover:text-rose-500'} />
              <span className="font-semibold text-sm">{post.likes}</span>
            </button>
            {/* 조회수는 헤더로 이동됨 */}
            <button
              onClick={async () => {
                if (!post) return;
                setScrapLoading(true);
                try {
                  const qid = post.id;
                  if (!isScrapped) {
                    await interviewService.addQuestionScrap(qid);
                    setIsScrapped(true);
                    try {
                      const { addSavedProblem } = await import('../../utils/myPageStore');
                      addSavedProblem({
                        id: qid,
                        category: post.category || 'CS',
                        subCategory: post.category || 'General',
                        title: post.title,
                        difficulty: 'Medium',
                        savedDate: new Date().toISOString().slice(0,10),
                        tags: [],
                      });
                    } catch (e) { console.error('persist saved problem failed', e); }
                  } else {
                    await interviewService.removeQuestionScrap(qid);
                    setIsScrapped(false);
                    try {
                      const { removeSavedProblem } = await import('../../utils/myPageStore');
                      removeSavedProblem(qid);
                    } catch (e) { console.error('remove saved problem failed', e); }
                  }
                } catch (e) {
                  console.error('Failed to toggle scrap', e);
                } finally {
                  setScrapLoading(false);
                }
              }}
              disabled={scrapLoading}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all group ${isScrapped ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 ring-2 ring-indigo-500/40' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white'}`}
            >
              <Bookmark size={16} className={isScrapped ? 'fill-current text-indigo-400' : 'group-hover:text-indigo-400'} />
            </button>
        </footer>
      </div>
    </div>
  );
};

export default StudyDetail;