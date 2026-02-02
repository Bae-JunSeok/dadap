import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getLikedPosts, removeLikedPost } from '../../../utils/myPageStore';
import { selectAllPosts, setPosts } from '../../../redux/slices/studySlice';
import { PAGE_SIZE } from './LikedPosts.constants';
import type { LikedPost } from './LikedPosts.types';

export const useLikedPosts = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const reduxPosts = useSelector(selectAllPosts);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<LikedPost[]>(() => getLikedPosts());

  useEffect(() => {
    const handler = () => setItems(getLikedPosts());
    window.addEventListener('myPage:likedUpdated', handler as EventListener);
    return () => window.removeEventListener('myPage:likedUpdated', handler as EventListener);
  }, []);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));

  const pagedItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return items.slice(start, start + PAGE_SIZE);
  }, [items, page]);

  const handleRemove = (id: number, type: string) => {
    try {
      removeLikedPost(id, type as any);
      setItems(getLikedPosts());
      
      if (type === 'study' && reduxPosts && reduxPosts.length) {
        const updated = reduxPosts.map((p: LikedPost) => 
          p.id === id ? { ...p, isLiked: false, likes: Math.max(0, (p.likes || 0) - 1) } : p
        );
        dispatch(setPosts(updated));
      }
    } catch (e) {
      console.error('Failed to remove liked post', e);
    }
  };

  const handleView = (id: number, type: string) => {
    if (type === 'study') navigate(`/study/post/${id}`);
    else navigate(`/community/${id}`);
  };

  return {
    items,
    pagedItems,
    page,
    totalPages,
    setPage,
    handleRemove,
    handleView
  };
};
