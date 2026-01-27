import React, { useState } from 'react';
import Studylog from './Studylog';
import Starter from './Starter';
import FrostedCard from './FrostedCard';

const RightContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'starter' | 'studylog'>('starter');

  return (
    <div className="w-full">
      {/* 탭 버튼 섹션 */}
      <div className="flex border-b border-gray-700 mb-4">
        <button
          className={`px-4 py-2 text-lg font-bold ${activeTab === 'starter' ? 'text-white border-b-2 border-white' : 'text-gray-500'}`}
          onClick={() => setActiveTab('starter')}
        >
          AI 면접 시작하기
        </button>
        <button
          className={`px-4 py-2 text-lg font-bold ${activeTab === 'studylog' ? 'text-white border-b-2 border-white' : 'text-gray-500'}`}
          onClick={() => setActiveTab('studylog')}
        >
          나의 학습 기록
        </button>
      </div>

      {/* 탭 콘텐츠 섹션 (글래스모피즘 적용) */}
      <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
        {activeTab === 'starter' && <Starter />}
        {activeTab === 'studylog' && <Studylog />}
      </div>

      {/* FrostedCard 섹션 (독립적 렌더링) */}
      <h2 className="text-4xl font-black text-white mt-8 mb-6 pl-2 tracking-tight">CS 지식 아카이브</h2>
      <FrostedCard />
    </div>
  );
};

export default RightContent;
