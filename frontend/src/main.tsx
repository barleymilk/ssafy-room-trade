import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { App } from './screens/App';
import { ChatListPage } from './screens/ChatListPage';
import { ChatRoomPage } from './screens/ChatRoomPage';
import { LoginPage } from './screens/LoginPage';
import { NewPostPage } from './screens/NewPostPage';
import { PostDetailPage } from './screens/PostDetailPage';
import { PostListPage } from './screens/PostListPage';
import './styles.css';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />}>
            <Route index element={<Navigate to="/posts" replace />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="posts" element={<PostListPage />} />
            <Route path="posts/new" element={<NewPostPage />} />
            <Route path="posts/:postId" element={<PostDetailPage />} />
            <Route path="chats" element={<ChatListPage />} />
            <Route path="chats/:roomId" element={<ChatRoomPage />} />
            <Route
              path="*"
              element={
                <main className="mx-auto max-w-3xl p-6">
                  <p className="text-lg font-semibold">페이지를 찾을 수 없습니다.</p>
                  <Link className="text-emerald-700 underline" to="/posts">
                    목록으로 돌아가기
                  </Link>
                </main>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);

