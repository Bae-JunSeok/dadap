import React, { useState } from 'react';

const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-10 right-10 z-[100] flex flex-col items-end gap-4">
      
      {/* 챗봇 대화창 (화이트 테마 적용) */}
      {isOpen && (
        <div className="w-80 h-[450px] bg-white border border-gray-200 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-5 duration-300">
          
          {/* 헤더: 밝은 회색 배경에 검정 텍스트 */}
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <span className="font-black italic uppercase tracking-widest text-sm text-black">AI Assistant</span>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-black transition-colors">✕</button>
          </div>
          
          {/* 메시지 영역: 흰색 배경에 어두운 메시지 박스 */}
          <div className="flex-1 p-6 overflow-y-auto bg-white">
            <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none mb-4 text-black text-sm">
              안녕하세요! 무엇을 도와드릴까요?
            </div>
          </div>

          {/* 입력창: 흰색 배경에 회색 입력 필드 */}
          <div className="p-4 border-t border-gray-100 bg-white">
            <input 
              type="text" 
              placeholder="Ask anything..." 
              className="w-full bg-gray-50 border border-gray-200 rounded-full py-2 px-4 text-xs text-black outline-none focus:border-black transition-colors"
            />
          </div>
        </div>
      )}

      {/* 챗봇 트리거 버튼 (화이트 배경으로 변경) */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-24 h-24 rounded-full border-2 bg-white flex items-center justify-center transition-all shadow-2xl group ${
          isOpen ? 'rotate-90 border-black' : 'border-gray-200 hover:scale-110 hover:border-black'
        }`}
      >
        <img 
          src="/images/cat_logo.png" 
          alt="Chatbot Logo" 
          className="w-14 group-hover:rotate-12 transition-transform" 
        />
      </button>
    </div>
  );
};

export default ChatBot;