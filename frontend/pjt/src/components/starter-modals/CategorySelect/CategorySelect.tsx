import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Rocket } from 'lucide-react';

import type { CategorySelectProps } from './CategorySelect.types';
import { CATEGORIES, CATEGORY_SELECT_VARIANTS, STYLES } from './CategorySelect.constants';
import { useCategorySelect } from './useCategorySelect';

import { CategoryItem } from './components/CategoryItem';
import { ModeSelectButton } from './components/ModeSelectButton';
import { SelectedCategoryCard } from './components/SelectedCategoryCard';

const CategorySelect: React.FC<CategorySelectProps> = ({ onBack }) => {
  const {
    selectedId,
    setSelectedId,
    selectedCategoryData,
    handleStart,
    handleBack
  } = useCategorySelect({ onBack });

  return (
    <motion.div
      variants={CATEGORY_SELECT_VARIANTS}
      initial="hidden"
      animate="visible"
      className="flex flex-col h-full text-text-main text-center"
    >
      {/* 상단 헤더: 뒤로 가기 버튼 */}
      <div className="px-8 pt-7 text-left">
        <button
          onClick={handleBack}
          className={STYLES.backButton}
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium text-sm">이전으로</span>
        </button>
      </div>

      {/* 메인 컨텐츠 영역 */}
      <div className="flex-1 flex flex-col px-8 pt-4 pb-12">

        {!selectedId ? (
          // [STEP 1] 카테고리 선택 화면
          <>
            <div className={STYLES.headerContainer}>
              <h3 className={STYLES.title}>기술 카테고리 선택</h3>
              <p className={STYLES.description}>면접 영역을 선택해주세요.</p>
            </div>

            <div className={STYLES.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <CategoryItem
                  key={cat.id}
                  category={cat}
                  onClick={setSelectedId}
                  isSelected={selectedId === cat.id}
                />
              ))}
            </div>
          </>
        ) : (
          // [STEP 2] 모드 선택 화면
          <div className={STYLES.modeSelectContainer}>
            {/* 상단 아이콘 */}
            <div className="inline-flex items-center justify-center w-14 h-14 bg-accent-primary/10 rounded-full mb-4 mx-auto">
                <Rocket className="w-7 h-7 text-accent-primary animate-pulse" />
            </div>

            <div className={STYLES.headerContainer}>
              <h2 className="text-xl font-bold mb-2 tracking-tight">준비 완료!</h2>
              <p className="text-text-sub mb-8 text-sm leading-relaxed break-keep">면접 방식을 선택해주세요.</p>
            </div>

            {/* 선택된 카테고리 표시 카드 */}
            {selectedCategoryData && (
              <SelectedCategoryCard categoryData={selectedCategoryData} />
            )}

            {/* 모드 선택 버튼 */}
            <div className={STYLES.modeButtonGrid}>
              <ModeSelectButton mode="practice" onClick={handleStart} />
              <ModeSelectButton mode="real" onClick={handleStart} />
            </div>
          </div>
        )}

      </div>
    </motion.div>
  );
};

export default CategorySelect;