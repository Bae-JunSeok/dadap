// pjt/src/components/Content/FrostedCard/index.tsx
import React, { useState } from 'react';

import { useFrostedCardData } from './useFrostedCardData';
import { useCardCarousel } from './useCardCarousel';
import Card from './CardItem';
import DetailModal from './DetailModal';
import type { CardItem } from './FrostedCard.types';

const FrostedCard: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<CardItem | null>(null);
  const { displayItems } = useFrostedCardData();
  const { position, getVelocity, carouselProps } = useCardCarousel({ itemCount: displayItems.length });

  const handleCardClick = (item: CardItem) => {
    // 드래그 직후에는 클릭이 방지되도록 약간의 임계값 설정
    if (getVelocity() < 1) {
      setSelectedItem(item);
    }
  };
  
  return (
    <div className="w-full flex flex-col font-sans selection:bg-accent-primary/20 relative select-none">
      
      <main 
        className="flex-1 w-full h-[50vh] min-h-[400px] flex justify-center items-center [perspective:4000px] overflow-hidden py-10 md:py-20 cursor-grab active:cursor-grabbing"
        {...carouselProps}
      >
        <div 
          className="flex w-max"
          style={{ transform: `translateX(${position}px)` }}
        >
          {displayItems.map((item, index) => (
            <Card
              key={`${item.id}-${index}`}
              item={item}
              index={index}
              totalItems={displayItems.length}
              onCardClick={handleCardClick}
            />
          ))}
        </div>
      </main>

      {selectedItem && (
        <DetailModal 
          selectedItem={selectedItem}
          onClose={() => setSelectedItem(null)}
          summaryMaxLength={150}
        />
      )}

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-text-muted text-xs font-black tracking-[0.3em] uppercase animate-pulse pointer-events-none">
        SWIPE TO EXPLORE · TAP TO VIEW DETAILS
      </div>
    </div>
  );
};

export default FrostedCard;
