import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import MyPageHeader from '../../components/MyPage/MyPageHeader';
import { boardsService } from '../../api/myBoardsService';
import type { BoardListItem } from '../../api/myBoardsService';

const MyStories: React.FC = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const [posts, setPosts] = useState<BoardListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // determine current user (nickname in userInfo) or fallback to username
  const getCurrentUser = () => {
    try {
      const _ui = localStorage.getItem('userInfo');
      const parsed = _ui ? JSON.parse(_ui) : null;
      return parsed?.nickname || localStorage.getItem('username') || '';
    } catch (e) {
      return localStorage.getItem('username') || '';
    }
  };

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await boardsService.getBoards();
        const currentUser = getCurrentUser();
        const myPosts = Array.isArray(data.posts)
          ? data.posts.filter(p => String(p.authorName || '').trim() === String(currentUser || '').trim())
          : [];
        setPosts(myPosts);
      } catch (err) {
        console.error('[MyStories] getBoards 에러:', err);
        setError('내가 쓴 글을 불러오지 못했습니다.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      <MyPageHeader
        title="My Stories"
        showDot={false}
      />

      <motion.div
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any } }
        }}
        className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-2xl"
      >
        {loading ? (
          <p className="text-zinc-400 text-center py-6">로딩 중...</p>
        ) : error ? (
          <p className="text-red-400 text-center py-6">{error}</p>
        ) : posts.length === 0 ? (
          <p className="text-zinc-400 text-center py-8">작성한 게시글이 없습니다.</p>
        ) : (
          <div className="flex flex-col divide-y divide-zinc-800">
            {posts.map((post) => (
              <button
                key={post.postId}
                onClick={() => navigate(`/community/${post.postId}`)}
                className="w-full text-left py-4 px-3 hover:bg-white/[0.02] transition-colors flex items-center justify-between"
              >
                <div>
                  <h3 className="text-lg font-bold text-white">{post.title || '(제목 없음)'}</h3>
                  <p className="text-zinc-500 text-sm mt-1">{(post.createdAt || '').slice(0,10)}</p>
                </div>
                <div className="text-zinc-500 text-sm flex items-center gap-4">
                  <span>좋아요 {post.likes ?? 0}</span>
                  <span>조회 {post.views ?? 0}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default MyStories;
