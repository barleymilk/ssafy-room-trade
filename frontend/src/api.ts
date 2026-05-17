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

