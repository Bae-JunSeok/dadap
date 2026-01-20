import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react'; // 닫기 아이콘 추가

interface ChatBotProps {
  isVisible: boolean;
  setIsVisible: (visible: boolean) => void;
}

const ChatBot: React.FC<ChatBotProps> = ({ isVisible, setIsVisible }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!isVisible) return null;

  return (
    <motion.div 
      drag 
      dragMomentum={false}
      className="fixed bottom-10 right-10 z-[150] flex flex-col items-end gap-4 touch-none cursor-grab active:cursor-grabbing"
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="w-80 h-[450px] bg-white border border-gray-200 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col cursor-default"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {/* 대화창 상단 헤더 로직 동일 */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 cursor-move">
              <span className="font-black italic uppercase tracking-widest text-sm text-black">AI Assistant</span>
              <button onClick={() => setIsOpen(false)} className="text-gray-300 hover:text-black transition-colors">✕</button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto bg-white scrollbar-hide">
              <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none text-black text-sm">안녕하세요!</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 트리거 버튼 컨테이너: 호버 시 X 표시 노출 */}
      <div className="relative group/trigger">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-24 h-24 rounded-full border-2 bg-white flex items-center justify-center shadow-2xl transition-all ${
            isOpen ? 'rotate-90 border-black' : 'border-gray-200 hover:border-black'
          }`}
        >
          <img src="/images/cat_logo.png" alt="Chatbot" className="w-14 pointer-events-none" />
        </motion.button>

        {/* [핵심] 닫기 버튼 (X): 트리거 버튼 위에 오버레이 배치 */}
        {!isOpen && (
          <button 
            onClick={(e) => {
              e.stopPropagation(); // 버튼 클릭 시 isOpen 토글 방지
              setIsVisible(false); // 전체 숨기기 실행
            }}
            className="absolute -top-1 -right-1 w-7 h-7 bg-black text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover/trigger:opacity-100 transition-opacity z-[160] border border-white/20 hover:bg-red-500"
          >
            <X size={14} strokeWidth={3} />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default ChatBot;