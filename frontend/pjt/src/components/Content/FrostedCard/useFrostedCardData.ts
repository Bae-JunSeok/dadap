// pjt/src/components/Content/FrostedCard/useFrostedCardData.ts
import { useState, useEffect, useMemo } from 'react';
import { interviewService } from '../../../api/interviewService';
import type { CardItem } from './FrostedCard.types';
import { FALLBACK_POOL, API_CATEGORIES, CATEGORY_COLOR_MAP, CAROUSEL_LAYOUT } from './FrostedCard.constants';

/**
 * FrostedCard 컴포넌트에 필요한 데이터를 관리하는 훅.
 * API를 통해 학습 데이터를 가져오고, 실패 시 폴백 데이터를 사용합니다.
 * 캐러셀에 표시될 아이템 목록을 생성하고 관리합니다.
 */
export const useFrostedCardData = () => {
  const [dataPool, setDataPool] = useState<CardItem[]>(FALLBACK_POOL);

  useEffect(() => {
    const fetchStudyData = async () => {
      try {
        const requests = API_CATEGORIES.map(cat =>
          interviewService.getQuestions({ categoryId: cat.id, page: 0, size: 10 })
            .then(res => ({ key: cat.key, items: (res as any).items || [] }))
            .catch(() => ({ key: cat.key, items: [] }))
        );

        const results = await Promise.all(requests);

        let combinedItems: CardItem[] = [];
        results.forEach(({ key, items }) => {
          if (items.length > 0 && CATEGORY_COLOR_MAP[key]) {
            // 각 카테고리에서 3개의 아이템을 무작위로 추출
            const shuffled = [...items].sort(() => Math.random() - 0.5).slice(0, 3);
            const mapped = shuffled.map((it: any) => ({
              id: it.questionId,
              questionId: it.questionId,
              category: key,
              title: it.title,
              desc: "학습 아카이브에서 상세 내용을 확인하세요."
            }));
            combinedItems = [...combinedItems, ...mapped];
          }
        });

        if (combinedItems.length > 0) {
          setDataPool(combinedItems);
        }
      } catch (e) {
        console.error("Failed to load slider data:", e);
        // 에러 발생 시 폴백 데이터가 이미 설정되어 있으므로 추가 작업 필요 없음
      }
    };
    fetchStudyData();
  }, []);

  // 무한 캐러셀을 위한 아이템 목록 생성 (원본 데이터를 섞어서 5세트 반복)
  const displayItems = useMemo(() => {
    if (dataPool.length === 0) return [];
    const shuffled = [...dataPool].sort(() => Math.random() - 0.5);
    return Array(CAROUSEL_LAYOUT.CAROUSEL_SETS).fill(shuffled).flat();
  }, [dataPool]);

  return { dataPool, displayItems };
};
