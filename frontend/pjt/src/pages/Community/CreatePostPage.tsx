import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { boardsService } from '../../api/myBoardsService';

const CreatePostPage: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  // imageUrl 상태 제거 (API 명세에 따라 사용하지 않음)
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const req = { title, content };
      await boardsService.createBoard(req, imageFile || undefined);
      navigate('/community');
    } catch (err: any) {
      setError(err?.response?.data?.message || '게시글 작성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] text-white flex flex-col">
      <header className="w-full py-12 px-0 bg-transparent text-center border-b border-zinc-800">
        <h2 className="text-4xl font-extrabold mb-2">게시글 작성</h2>
      </header>
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-8 justify-start items-center w-full px-0 py-12">
        <div className="w-full max-w-2xl">
          <label className="block mb-2 font-semibold text-lg">제목</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full px-5 py-4 rounded bg-zinc-800 border border-zinc-700 focus:outline-none focus:border-indigo-500 text-lg"
            required
          />
        </div>
        <div className="w-full max-w-2xl">
          <label className="block mb-2 font-semibold text-lg">내용</label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            className="w-full px-5 py-4 rounded bg-zinc-800 border border-zinc-700 focus:outline-none focus:border-indigo-500 min-h-[200px] text-lg"
            required
          />
        </div>
        <div className="w-full max-w-2xl">
          <label className="block mb-2 font-semibold text-lg">이미지 파일 업로드 (선택)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full text-zinc-300"
          />
        </div>
        {error && <div className="w-full max-w-2xl text-red-400 text-center text-base">{error}</div>}
        <div className="w-full max-w-2xl">
          <button
            type="submit"
            className="w-full py-4 rounded bg-indigo-600 hover:bg-indigo-700 font-bold text-xl transition-colors disabled:opacity-50"
            disabled={loading}
          >
            {loading ? '작성 중...' : '작성하기'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePostPage;
