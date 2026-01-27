import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: 로컬 스토리지의 토큰 자동 주입
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    const isAuthRoute = config.url?.startsWith('/auth/');

    // Only attach the token if it exists and the request is not for a public auth route
    if (token && config.headers && !isAuthRoute) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터: 데이터 추출 및 공통 에러 처리
axiosInstance.interceptors.response.use(
  (response) => {
    // 백엔드 응답의 data 필드(실제 데이터)만 반환
    return response.data;
  },
  async (error) => {
    // 여기서 추후 401 에러(토큰 만료) 발생 시 갱신 로직을 추가할 수 있습니다.
    return Promise.reject(error);
  }
);

export default axiosInstance;
