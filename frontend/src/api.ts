import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  const userId = localStorage.getItem('currentUserId');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  if (userId) {
    config.headers['x-user-id'] = userId;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // 토큰 만료/위조로 인한 401 → 세션 정리 후 로그인 페이지로
    // 단, /users/login 요청 자체의 401(잘못된 비밀번호)은 LoginPage가 처리해야 하므로 제외
    const status = err?.response?.status;
    const url: string | undefined = err?.config?.url;
    const isLoginRequest = url?.endsWith('/users/login');

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('currentUserId');
      localStorage.removeItem('currentUserNickname');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  },
);

export type User = {
  id: string;
  email: string;
  nickname: string;
};

export type PostCategory = 'ROOM' | 'ITEM' | 'BOOK';
export type PostStatus = 'AVAILABLE' | 'RESERVED' | 'DONE';

export type PostListItem = {
  id: number;
  category: PostCategory;
  title: string;
  price: number;
  status: PostStatus;
  location: string;
  thumbnail_url: string | null;
  distance_from_ssafy_meters: number | null;
  author: User;
  created_at: string;
  updated_at: string;
  deposit?: number | null;
  monthly_rent?: number | null;
};

export type PostDetail = PostListItem & {
  description: string;
  address: string | null;
  detail_address: string | null;
  latitude: number | null;
  longitude: number | null;
  available_date: string | null;
  deposit: number | null;
  monthly_rent: number | null;
  maintenance_fee: number | null;
  included_options: string[] | null;
  landlord_consent_checked: boolean | null;
  images: { id: number; url: string; sort_order: number }[];
};

export type ChatRoom = {
  id: number;
  post: {
    id: number;
    title: string;
    thumbnail_url: string | null;
    status: PostStatus;
  };
  other_user: User;
  last_message: { content: string; created_at: string } | null;
};

export type Message = {
  id: number;
  chat_room_id: number;
  sender_id: string;
  content: string;
  created_at: string;
};

export type GeocodeResult = {
  address: string;
  latitude: number;
  longitude: number;
  distance_from_ssafy_meters: number;
};