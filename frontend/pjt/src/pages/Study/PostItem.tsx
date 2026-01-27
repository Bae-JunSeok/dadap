import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Eye, Heart } from 'lucide-react';

// studySlice의 StudyPost 인터페이스와 호환되도록 Props 정의
interface PostItemProps {
  id: number;
  title: string;
  author: string;
  date: string;
  category: string;
  comments: number;
  views: number;
  likes: number; // 추가
  isLiked?: boolean; // 추가
}

const PostItem: React.FC<PostItemProps> = ({ id, title, author, date, category, comments, views, likes, isLiked }) => {
  return (
    <Link 
      to={`/study/post/${id}`} 
      className="block bg-zinc-900/50 border-b border-zinc-800/50 p-6 transition-all duration-300 hover:bg-zinc-900 group"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-full border border-indigo-500/20 uppercase">
              {category}
            </span>
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">
            {title}
          </h3>
        </div>
        
        <div className="flex items-center gap-6 text-zinc-500 text-xs font-medium mt-2 sm:mt-0 w-full sm:w-auto justify-between">
          <div className="flex items-center gap-2">
            <img src="/images/cat_logo.png" alt="Author" className="w-6 h-6 rounded-full bg-zinc-800" />
            <span>{author}</span>
          </div>
          <span className="hidden sm:block text-zinc-600">{date}</span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 hover:text-white transition-colors">
              <MessageCircle size={14} /> {comments}
            </span>
            <span className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-rose-500' : 'hover:text-white'}`}>
              <Heart size={14} className={isLiked ? 'fill-current' : ''} /> {likes}
            </span>
            <span className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Eye size={14} /> {views}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PostItem;