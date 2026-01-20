import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react'; // 닫기 아이콘

interface ChatBotProps {
  isVisible: boolean;
  setIsVisible: (visible: boolean) => void;
}

const ChatBot: React.FC<ChatBotProps> = ({ isVisible, setIsVisible }) => {
  const [isOpen, setIsOpen] = useState(false); // 채팅 창 열림/닫힘 상태 (최소화/최대화)

  return (
    <motion.div 
      drag 
      dragMomentum={false}
      // isVisible prop에 따라 전체 컨테이너의 가시성을 조절
      initial={{ opacity: 1, scale: 1 }}
      animate={{ opacity: isVisible ? 1 : 0, scale: isVisible ? 1 : 0.8 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="fixed bottom-10 right-10 z-[150] flex flex-col items-end gap-4 touch-none cursor-grab active:cursor-grabbing"
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="w-80 h-[450px] bg-white/[0.05] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col cursor-default backdrop-blur-md"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {/* 대화창 상단 헤더 */}
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/[0.03] cursor-move">
              <span className="font-black italic uppercase tracking-widest text-sm text-white">AI Assistant</span>
              <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white transition-colors"><X size={16} /></button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto bg-white/[0.01] scrollbar-hide text-white">
              {/* 대화 내용 */}
              <div className="bg-white/5 p-3 rounded-xl rounded-tl-none text-sm text-white">안녕하세요! 무엇을 도와드릴까요?</div>
              {/* 추가적인 대화 UI는 여기에 구현 */}
            </div>
            {/* 하단 입력창 */}
            <div className="p-4 border-t border-white/10 bg-white/[0.03]">
              <input type="text" placeholder="메시지를 입력하세요..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 outline-none transition-colors" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 트리거 버튼 (챗봇이 보일 때의 아이콘) */}
      <div className="relative group/trigger">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-16 h-16 rounded-full border border-gray-300 flex items-center justify-center shadow-lg transition-all backdrop-blur-sm ${
            isOpen ? 'bg-white rotate-90 text-black' : 'bg-white hover:bg-gray-100'
          }`}
          title={isOpen ? "Minimize Chat" : "Open Chat"}
        >
          <img src="/images/cat_logo.png" alt="Chatbot" className="w-10 pointer-events-none" />
        </motion.button>

        {/* 닫기 버튼 (X): 챗봇 전체를 숨김 */}
        {!isOpen && (
          <button 
            onClick={(e) => {
              e.stopPropagation(); 
              setIsVisible(false); 
            }}
            className="absolute -top-1 -right-1 w-6 h-6 bg-black text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover/trigger:opacity-100 transition-opacity z-[160] border border-white/20 hover:bg-rose-500"
            title="Close AI Assistant"
          >
            <X size={12} strokeWidth={3} />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default ChatBot;