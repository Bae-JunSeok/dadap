import type { GlobalApiResponse } from '../../types/api/common';
import type { MyPageData } from '../../types/api/mypage';

/**
 * 마이페이지 관련 API 서비스 (현재 Mock 데이터 기반)
 */
export const mypageService = {
  // 마이페이지 전체 데이터 조회
  getMyPageData: async (): Promise<GlobalApiResponse<MyPageData>> => {
    // 실제 API 부재로 인한 Mock 데이터 반환
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          status: 200,
          message: "OK",
          data: {
            stats: {
              successRate: "92%",
              mockCount: 24,
              streak: 12,
              savedCount: 156,
            },
            aiLogs: [
              { id: 1, title: "AI Interview Log", description: "Deep-learning based behavioral analysis data.", path: "/mypage/ai-log", createdAt: "2026.01.25" }
            ],
            csLogs: [
              { id: 2, title: "CS Knowledge Log", description: "Hierarchical retrieval performance records.", path: "/mypage/cs-log", createdAt: "2026.01.24" }
            ]
          }
        });
      }, 500);
    });
  },

  // 프로필 정보 업데이트 (예시)
  updateProfile: async (data: any): Promise<GlobalApiResponse<null>> => {
    return { status: 200, message: "프로필이 업데이트되었습니다.", data: null };
  }
};
