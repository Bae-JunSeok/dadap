import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Eye } from 'lucide-react'; // Heart 대신 조회수(Eye) 사용

// studySlice의 StudyPost 인터페이스와 호환되도록 Props 정의
interface PostItemProps {
  id: number; // slice의 id는 number입니다.
  title: string;
  author: string;
  date: string;
  category: string;
  comments: number;
  views: number; // likes 대신 views를 사용합니다.
}

const PostItem: React.FC<PostItemProps> = ({ id, title, author, date, category, comments, views }) => {
  return (
    <Link 
      to={`/study/post/${id}`} 
      className="block bg-zinc-900/50 border-b border-zinc-800/50 p-6 transition-all duration-300 hover:bg-zinc-900"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-full border border-indigo-500/20 uppercase">
              {category}
            </span>
          </div>
          <h3 className="text-lg font-bold text-white">
            {title}
          </h3>
        </div>
        
        <div className="flex items-center gap-6 text-zinc-500 text-xs font-medium mt-2 sm:mt-0 w-full sm:w-auto justify-between">
          <div className="flex items-center gap-2">
            {/* 이미지는 더미 혹은 props로 받을 수 있습니다 */}
            <img src="/images/cat_logo.png" alt="Author" className="w-6 h-6 rounded-full bg-zinc-800" />
            <span>{author}</span>
          </div>
          <span className="hidden sm:block">{date}</span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <MessageCircle size={14} /> {comments}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye size={14} /> {views}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PostItem;