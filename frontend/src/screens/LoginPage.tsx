import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, type User } from '../api';
import { setCurrentUser } from '../session';

export function LoginPage() {
  const navigate = useNavigate();
  const { data = [], isLoading } = useQuery({
    queryKey: ['mock-users'],
    queryFn: async () => (await api.get<User[]>('/users/mock')).data,
  });

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-3xl font-bold">사용자 선택</h1>
      <p className="mt-2 text-stone-600">MVP에서는 SSAFY 인증 대신 더미 사용자로 시연합니다.</p>
      <div className="mt-6 grid gap-3">
        {isLoading && <p>사용자를 불러오는 중입니다.</p>}
        {data.map((user) => (
          <button
            key={user.id}
            className="rounded-lg border border-stone-200 bg-white px-4 py-4 text-left shadow-sm hover:border-emerald-600"
            onClick={() => {
              setCurrentUser(user);
              navigate('/posts');
            }}
            type="button"
          >
            <span className="font-semibold">{user.nickname}</span>
          </button>
        ))}
      </div>
    </main>
  );
}

