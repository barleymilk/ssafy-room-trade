import { useMutation } from '@tanstack/react-query';
import type { InputHTMLAttributes } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { api, type PostCategory } from '../api';
import { formatDistance } from '../format';

type FormValues = {
  category: PostCategory;
  title: string;
  price: number;
  location: string;
  description: string;
  address?: string;
  detail_address?: string;
  available_date?: string;
  deposit?: number;
  monthly_rent?: number;
  maintenance_fee?: number;
  included_options?: string;
  images: FileList;
};

export function NewPostPage() {
  const navigate = useNavigate();
  const [distance, setDistance] = useState<number | null>(null);
  const [showConsent, setShowConsent] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const { register, handleSubmit, watch, getValues } = useForm<FormValues>({
    defaultValues: { category: 'ROOM', price: 0 },
  });
  const category = watch('category');

  const mutation = useMutation({
    mutationFn: async ({ values, consent }: { values: FormValues; consent: boolean }) => {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (key === 'images' || value == null || value === '') return;
        if (key === 'included_options') {
          formData.append(key, JSON.stringify(String(value).split(',').map((item) => item.trim()).filter(Boolean)));
        } else {
          formData.append(key, String(value));
        }
      });
      formData.append('landlord_consent_checked', String(consent));
      Array.from(values.images ?? []).slice(0, 3).forEach((file) => formData.append('images', file));
      return (await api.post<{ id: number }>('/posts', formData)).data;
    },
    onSuccess: ({ id }) => navigate(`/posts/${id}`),
  });

  const submit = (values: FormValues) => {
    if (values.category === 'ROOM') {
      setShowConsent(true);
      return;
    }
    mutation.mutate({ values, consent: false });
  };

  async function checkAddress() {
    const address = getValues('address');
    if (!address) return;
    const response = await api.get('/geocode', { params: { address } });
    setDistance(response.data.distance_from_ssafy_meters);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">게시글 등록</h1>
      <form className="mt-6 grid gap-5" onSubmit={handleSubmit(submit)}>
        <label className="grid gap-2">
          <span className="font-medium">카테고리</span>
          <select className="rounded-md border px-3 py-2" {...register('category')}>
            <option value="ROOM">원룸 인수</option>
            <option value="ITEM">생활물품</option>
            <option value="BOOK">교재</option>
          </select>
        </label>
        <Input label="제목" {...register('title', { required: true })} />
        <Input label="가격" type="number" {...register('price', { valueAsNumber: true })} />
        <Input label="위치" {...register('location', { required: true })} />
        <label className="grid gap-2">
          <span className="font-medium">설명</span>
          <textarea className="min-h-32 rounded-md border px-3 py-2" {...register('description', { required: true })} />
        </label>
        <label className="grid gap-2">
          <span className="font-medium">이미지</span>
          <input
            accept="image/jpeg,image/png,image/webp"
            multiple
            type="file"
            {...register('images', {
              onChange: (event) => {
                const input = event.target as HTMLInputElement;
                const files = Array.from(input.files ?? []).slice(0, 3);
                setPreviewUrls(files.map((file) => URL.createObjectURL(file)));
              },
            })}
          />
        </label>
        {previewUrls.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {previewUrls.map((url) => (
              <img key={url} className="aspect-square rounded-md object-cover" src={url} alt="" />
            ))}
          </div>
        )}

        {category === 'ROOM' && (
          <section className="grid gap-4 border-t border-stone-200 pt-5">
            <div className="grid gap-2">
              <span className="font-medium">주소</span>
              <div className="flex gap-2">
                <input className="flex-1 rounded-md border px-3 py-2" {...register('address')} />
                <button className="rounded-md border bg-white px-3 py-2" onClick={checkAddress} type="button">
                  주소 확인
                </button>
              </div>
              {distance != null && <p className="text-sm text-emerald-700">SSAFY 구미 교육장까지 {formatDistance(distance)}</p>}
            </div>
            <Input label="상세 주소" {...register('detail_address')} />
            <Input label="입주 가능일" type="date" {...register('available_date')} />
            <Input label="보증금" type="number" {...register('deposit', { valueAsNumber: true })} />
            <Input label="월세" type="number" {...register('monthly_rent', { valueAsNumber: true })} />
            <Input label="관리비" type="number" {...register('maintenance_fee', { valueAsNumber: true })} />
            <Input label="포함 옵션" placeholder="책상, 의자, 전자레인지" {...register('included_options')} />
          </section>
        )}

        {mutation.isError && <p className="text-sm text-red-700">등록에 실패했습니다. 환경 변수와 입력값을 확인하세요.</p>}
        <button className="rounded-md bg-emerald-700 px-4 py-3 font-semibold text-white" type="submit">
          등록하기
        </button>
      </form>

      {showConsent && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold">원룸 인수 등록 전 확인이 필요해요.</h2>
            <p className="mt-3 text-stone-700">
              임대차 계약에 따라 제3자에게 방을 인도하거나 승계하려면 집주인 또는 관리자의 사전 동의가 필요할 수 있습니다.
              집주인/관리자에게 양도 가능 여부를 확인했나요?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button className="rounded-md border px-4 py-2" onClick={() => setShowConsent(false)} type="button">
                아직 확인 전
              </button>
              <button
                className="rounded-md bg-emerald-700 px-4 py-2 text-white"
                onClick={() => mutation.mutate({ values: getValues(), consent: true })}
                type="button"
              >
                확인했어요
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Input(props: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <label className="grid gap-2">
      <span className="font-medium">{label}</span>
      <input className="rounded-md border px-3 py-2" {...rest} />
    </label>
  );
}
