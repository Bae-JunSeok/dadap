import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import PostItem from './PostItem';
import CategoryBar from './CategoryBar'; 

import { useSelector, useDispatch } from 'react-redux';
import { 
  selectFilteredPosts, 
  selectCurrentCategory, 
  type StudyPost,
  setPosts,
  setCategory,
} from '../../redux/slices/studySlice';
import { mockPosts } from './studyMock';
import { interviewService } from '../../api/interviewService';

const StudyList: React.FC = () => {
  const { category } = useParams<{ category: string }>();
  // filteredPosts는 Redux의 currentCategory에 의존하므로, 
  // Redux 상태 업데이트와 데이터 페칭을 URL 기준으로 맞춰야 합니다.
  const filteredPosts = useSelector(selectFilteredPosts);
  const currentCategory = useSelector(selectCurrentCategory);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // 1. URL 파라미터가 변경되면 Redux currentCategory 동기화
  useEffect(() => {
    if (category) {
      let cat = category.toUpperCase();
      // URL 단축어 -> 실제 카테고리명 매핑
      if (cat === 'DSA') cat = 'DATA STR';
      if (cat === 'NW') cat = 'NETWORK';
      
      dispatch(setCategory(cat));
    } else {
        // category 파라미터가 없으면 기본값 ALL로 설정 (혹은 리다이렉트되겠지만)
        dispatch(setCategory('ALL'));
    }
  }, [category, dispatch]);

  // 제목 기반 카테고리 추론 함수 (백엔드 미지원 대응)
  const inferCategory = (title: string, defaultCat: string): string => {
    const t = title.toUpperCase();
    if (t.includes('DB') || t.includes('SQL') || t.includes('트랜잭션') || t.includes('TRANSACTION') || t.includes('INDEX') || t.includes('정규화')) return 'DB';
    if (t.includes('TCP') || t.includes('IP') || t.includes('HTTP') || t.includes('OSI') || t.includes('LAN') || t.includes('소켓') || t.includes('네트워크')) return 'NETWORK';
    if (t.includes('REACT') || t.includes('VUE') || t.includes('CSS') || t.includes('DOM') || t.includes('브라우저') || t.includes('JAVASCRIPT') || t.includes('TYPESCRIPT') || t.includes('FE')) return 'FE';
    if (t.includes('SPRING') || t.includes('JAVA') || t.includes('JVM') || t.includes('GC') || t.includes('API') || t.includes('REST') || t.includes('BE')) return 'BE';
    if (t.includes('운영체제') || t.includes('OS') || t.includes('프로세스') || t.includes('스레드') || t.includes('메모리') || t.includes('스케줄링') || t.includes('CS')) return 'CS';
    if (t.includes('알고리즘') || t.includes('자료구조') || t.includes('STACK') || t.includes('QUEUE') || t.includes('TREE') || t.includes('GRAPH') || t.includes('정렬')) return 'DATA STR';
    
    // 추론 실패 시
    return defaultCat === 'ALL' ? 'CS' : defaultCat; 
  };

  useEffect(() => {
    // 백엔드에서 질문 목록을 받아와 Redux에 저장
    const fetchPosts = async () => {
      try {
        setLoading(true);
        // URL의 category 파라미터를 기준으로 API 요청
        const rawCat = category ? category.toUpperCase() : 'ALL';
        let catKey = rawCat;
        if (catKey === 'DSA') catKey = 'DATA STR';
        if (catKey === 'NW') catKey = 'NETWORK';

        const categoryMap: Record<string, number> = {
          DB: 1,
          CS: 2,
          FE: 3,
          BE: 4,
          NETWORK: 5,
          'DATA STR': 6,
        };

        const categoryIdToName: Record<number, string> = {
          1: 'DB',
          2: 'CS',
          3: 'FE',
          4: 'BE',
          5: 'NETWORK',
          6: 'DATA STR',
        };

        const categoryId = categoryMap[catKey];

        const params: { categoryId?: number; page?: number; size?: number } = { page, size: 10 };
        if (categoryId) params.categoryId = categoryId;

        const res = await interviewService.getQuestions(params);
        console.log('getQuestions response:', res);
        
        const items = (res as any).items || [];
        setTotalPages((res as any).totalPages ?? 1);
        const mapped: StudyPost[] = items.map((it: any) => {
          // 1. API가 categoryId를 준 경우 (이상적)
          let finalCategory = it.categoryId ? categoryIdToName[it.categoryId] : undefined;
          
          // 2. API가 안 줬고, 현재 ALL 탭인 경우 -> 제목 기반 추론
          if (!finalCategory && catKey === 'ALL') {
              finalCategory = inferCategory(it.title, 'CS');
          }

          // 3. API가 안 줬고, 특정 탭인 경우 -> 해당 탭 이름 사용
          if (!finalCategory) {
              finalCategory = catKey;
          }
          
          return {
            id: it.questionId,
            title: it.title,
            category: finalCategory || 'CS',
            author: 'DADAP_Archive',
            date: '',
            views: 0,
            comments: 0,
            content: '',
          };
        });
        console.log('mapped study posts:', mapped);
        dispatch(setPosts(mapped));
      } catch (e) {
        console.error('Failed to load study posts, using mock data', e);
        dispatch(setPosts(mockPosts()));
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [dispatch, category, page]); // 의존성: currentCategory 대신 URL category 사용

  // 로그 전용: 사용자가 카테고리 버튼을 클릭할 때마다 categoryId를 콘솔에 찍습니다.
  useEffect(() => {
    const categoryMap: Record<string, number> = {
      DB: 1,
      CS: 2,
      FE: 3,
      BE: 4,
      NETWORK: 5,
      'DATA STR': 6,
    };
    const key = currentCategory?.toUpperCase?.() || 'ALL';
    const categoryId = categoryMap[key];
    console.log('category changed:', currentCategory, 'categoryId:', categoryId);
    // reset to first page when category changes
    setPage(0);
  }, [currentCategory]);

  return (
    <div className="relative min-h-screen w-full bg-[#050505] pb-20 font-sans text-white overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[#050505] bg-[radial-gradient(#1E1E1E_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]"></div>
        </div>

      <div className="relative z-10 max-w-5xl mx-auto pt-32 px-6">
        {/* 헤더: 카테고리 선택에 따라 제목 변경 */}
        <div className="text-center mb-16">
          <h1 className="text-7xl md:text-8xl font-black text-white tracking-tighter italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-4">
            {currentCategory === 'ALL' ? 'CS STUDY' : currentCategory}
          </h1>
          <p className="text-zinc-400 font-bold tracking-[0.2em] uppercase text-sm">
            Knowledge Archive & Community
          </p>
        </div>

        {/* 카테고리 버튼들 */}
        <div className="mb-12">
            <CategoryBar />
        </div>

        {/* 게시글 목록 */}
        <main className="border-t border-zinc-800/50">
          {loading ? (
            <div className="text-center py-20">
              <p className="text-zinc-500">로딩 중...</p>
            </div>
          ) : filteredPosts.length > 0 ? (
            filteredPosts.map((post: StudyPost) => (
              <PostItem
                key={post.id}
                id={post.id}
                title={post.title}
                author={post.author}
                date={post.date}
                category={post.category}
                comments={post.comments}
                views={post.views}
                likes={post.likes}
                isLiked={post.isLiked}
              />
            ))
          ) : (
            <div className="text-center py-20">
              <p className="text-zinc-500">해당 카테고리에 게시물이 없습니다.</p>
            </div>
          )}
        </main>

        {/* 페이지네이션 UI */}
        <footer className="flex justify-center items-center gap-3 mt-16 pb-16">
          <button
            onClick={() => setPage(0)}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all"
            disabled={page <= 0}
            title="First Page"
          >
            <ChevronsLeft size={18} />
          </button>
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all"
            disabled={page <= 0}
          >
            <ChevronLeft size={18} />
          </button>
          {(() => {
            const pageSize = 10;
            const startPage = Math.floor(page / pageSize) * pageSize;
            const endPage = Math.min(totalPages, startPage + pageSize);

            return Array.from({ length: endPage - startPage }).map((_, idx) => {
              const p = startPage + idx;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-lg font-bold text-sm transition-colors ${
                    p === page
                      ? 'bg-indigo-600 text-white border border-indigo-500'
                      : 'bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white'
                  }`}
                >
                  {p + 1}
                </button>
              );
            });
          })()}
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all"
            disabled={page >= totalPages - 1}
          >
            <ChevronRight size={18} />
          </button>
          <button
            onClick={() => setPage(totalPages - 1)}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all"
            disabled={page >= totalPages - 1}
            title="Last Page"
          >
            <ChevronsRight size={18} />
          </button>
        </footer>
      </div>
    </div>
  );
};

export default StudyList;