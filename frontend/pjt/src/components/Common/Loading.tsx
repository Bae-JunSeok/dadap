import React from 'react';

const Loading = () => {
  return (
    <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-50 overflow-hidden">
      <div className="w-96 h-96 animate-float-pulse"> {/* 크기를 w-96 h-96으로 증가 */}
        <img
          src="/images/cat_mascot.png"
          alt="서비스 로딩 중..."
          className="w-full h-full object-contain"
        />
      </div>
      <p className="mt-8 text-gray-800 text-xl font-semibold">
        서비스를 준비 중입니다...
      </p>
      <style>{`
        @keyframes float-pulse {
          0% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          50% {
            transform: translateY(-10px) scale(1.05);
            opacity: 0.9;
          }
          100% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
        .animate-float-pulse {
          animation: float-pulse 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Loading;