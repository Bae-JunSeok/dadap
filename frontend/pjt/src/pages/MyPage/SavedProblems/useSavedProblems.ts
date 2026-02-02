import { useState, useEffect, useMemo } from 'react';
import { getSavedProblems, removeSavedProblem } from '../../../utils/myPageStore';
import type { SavedProblem } from '../../../components/MyPage/SavedProblemItem';
import { PAGE_SIZE } from './SavedProblems.constants';

export const useSavedProblems = () => {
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

  const pagedItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE);
  }, [items, page]);

  const handleRemove = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    removeSavedProblem(id);
  };

  return {
    items,
    pagedItems,
    page,
    totalPages,
    setPage,
    handleRemove
  };
};
