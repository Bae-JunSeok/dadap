import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import MyPageHeader from '../../components/MyPage/MyPageHeader';
import SavedProblemItem from '../../components/MyPage/SavedProblemItem';
import type { SavedProblem } from '../../components/MyPage/SavedProblemItem';
import { getSavedProblems, removeSavedProblem } from '../../utils/myPageStore';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

const PAGE_SIZE = 7;

const SavedProblems: React.FC = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<SavedProblem[]>(() => getSavedProblems());

  useEffect(() => {
    const handler = () => setItems(getSavedProblems());
    window.addEventListener('myPage:savedUpdated', handler as EventListener);
    return () => window.removeEventListener('myPage:savedUpdated', handler as EventListener);
  }, []);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE);
  }, [items, page]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      <MyPageHeader
        title="Saved Problems"
        showDot={false}
      />

      <motion.div
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any } }
        }}
        className="p-12 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-2xl"
      >
        <div className="grid grid-cols-1 gap-6">
          {items.length === 0 ? (
            <p className="text-zinc-400 text-center py-12">저장된 문제 목록이 없습니다.</p>
          ) : (
            paged.map((p) => (
              <SavedProblemItem
                key={p.id}
                problem={p}
                onSolve={(id) => navigate(`/study/post/${id}`)}
                onDelete={(id, e) => { e.stopPropagation(); removeSavedProblem(id); }}
              />
            ))
          )}
        </div>

        {/* Pagination controls */}
        {items.length > PAGE_SIZE && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              onClick={() => setPage(1)}
              disabled={page === 1}
              className={`w-10 h-10 rounded-md flex items-center justify-center border border-white/10 ${page === 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/5'}`}
              aria-label="first"
            >
              <ChevronsLeft size={16} />
            </button>

            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className={`w-10 h-10 rounded-md flex items-center justify-center border border-white/10 ${page === 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/5'}`}
              aria-label="prev"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const n = idx + 1;
              return (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  aria-current={page === n ? 'page' : undefined}
                  className={`w-10 h-10 rounded-md flex items-center justify-center border ${page === n ? 'bg-zinc-700 text-white border-zinc-700' : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'}`}
                >{n}</button>
              );
            })}

            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className={`w-10 h-10 rounded-md flex items-center justify-center border border-white/10 ${page === totalPages ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/5'}`}
              aria-label="next"
            >
              <ChevronRight size={16} />
            </button>

            <button
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className={`w-10 h-10 rounded-md flex items-center justify-center border border-white/10 ${page === totalPages ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/5'}`}
              aria-label="last"
            >
              <ChevronsRight size={16} />
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default SavedProblems;