import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAllPosts, type StudyPost } from '../../redux/slices/studySlice';
import PostItem from '../Study/PostItem';
import MyPageHeader from '../../components/MyPage/MyPageHeader';

const LikedPosts: React.FC = () => {
  const navigate = useNavigate();
  const allPosts = useSelector(selectAllPosts);
  const likedPosts = allPosts.filter((post: StudyPost) => post.isLiked);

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
        title="Liked Posts"
        description="Your curated collection of interesting study articles."
        showDot={false}
      >
        <div className="flex items-center gap-3 px-6 py-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-400 shadow-xl shadow-rose-500/5">
          <Heart size={16} className="fill-current" />
          <span className="text-sm font-black uppercase tracking-widest">{likedPosts.length} Posts</span>
        </div>
      </MyPageHeader>
          
      <div className="rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-2xl overflow-hidden shadow-2xl">
            {likedPosts.length > 0 ? (
              <div className="divide-y divide-white/5">
                <AnimatePresence mode="popLayout">
                  {likedPosts.map((post: StudyPost) => (
                    <motion.div
                      key={post.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <PostItem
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
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="p-20 text-center">
                <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-700 mx-auto mb-6 shadow-inner">
                  <Heart size={32} />
                </div>
                <h3 className="text-xl font-bold text-zinc-300 mb-2">No liked posts yet</h3>
                <p className="text-zinc-500 max-w-xs mx-auto">
                  Articles you like while studying will appear here for easy access.
                </p>
                <button 
                  onClick={() => navigate('/study')}
                  className="mt-8 px-8 py-3 rounded-xl bg-white text-black font-bold hover:bg-rose-500 hover:text-white transition-all shadow-lg"
                >
                  Explore Study
                </button>
              </div>
            )}
          </div>
    </motion.div>
  );
};

export default LikedPosts;
