import { useMutation, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  Armchair,
  Calendar,
  Camera,
  ChevronLeft,
  Footprints,
  ImageIcon,
  Info,
  MapPin,
  Microwave,
  Plus,
  Refrigerator,
  Search,
  WashingMachine,
  X,
} from 'lucide-react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { StatusStatePreset } from '../components/StatusState';
import { api, type GeocodeResult, type PostCategory, type PostDetail } from '../api';
import { formatDistance } from '../format';
import { appendPostFormFields, MAX_POST_IMAGES, type PostFormValues } from '../postForm';
import { FORM_PAGE_HEADER_INNER, MOBILE_STICKY_FOOTER, SUBPAGE_HEADER } from '../layout';
import { getCurrentUserId } from '../session';

const MAX_IMAGES = MAX_POST_IMAGES;

const categories: { value: PostCategory; label: string }[] = [
  { value: 'ROOM', label: '원룸' },
  { value: 'ITEM', label: '생활물품' },
  { value: 'BOOK', label: '교재' },
];

const roomOptions = [
  { id: '책상', label: '책상', icon: Armchair },
  { id: '의자', label: '의자', icon: Armchair },
  { id: '전자레인지', label: '전자레인지', icon: Microwave },
  { id: '냉장고', label: '냉장고', icon: Refrigerator },
  { id: '세탁기', label: '세탁기', icon: WashingMachine },
] as const;

type ExistingImage = { id: number; url: string };

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}

export function NewPostPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { postId: postIdParam } = useParams();
  const isEdit = location.pathname.endsWith('/edit');
  const editPostId = isEdit && postIdParam ? Number(postIdParam) : null;
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [existingImages, setExistingImages] = useState<ExistingImage[]>([]);
  const [distance, setDistance] = useState<number | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressQuery, setAddressQuery] = useState('');
  const [addressGeocode, setAddressGeocode] = useState<GeocodeResult | null>(null);
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [showConsent, setShowConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [imageUploadError, setImageUploadError] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [transferNegotiable, setTransferNegotiable] = useState(false);
  const [petsAllowed, setPetsAllowed] = useState(false);

  const { register, handleSubmit, watch, getValues, setValue, reset } = useForm<PostFormValues>({
    shouldUnregister: true,
    defaultValues: {
      category: 'ROOM',
      price: 0,
      deposit: 0,
      monthly_rent: 0,
      maintenance_fee: 0,
    },
  });
  const category = watch('category') ?? 'ROOM';

  const { data: editingPost, isLoading: isLoadingPost } = useQuery({
    queryKey: ['post', editPostId],
    queryFn: async () => (await api.get<PostDetail>(`/posts/${editPostId}`)).data,
    enabled: isEdit && Boolean(editPostId),
  });

  useEffect(() => {
    if (!isEdit || !editingPost) return;

    const userId = getCurrentUserId();
    if (!userId || userId !== editingPost.author.id) {
      navigate('/my-posts', { replace: true });
      return;
    }

    reset({
      category: editingPost.category,
      title: editingPost.title,
      price: editingPost.category === 'ROOM' ? 0 : editingPost.price,
      location: editingPost.location,
      description: editingPost.description,
      address: editingPost.address ?? '',
      detail_address: editingPost.detail_address ?? '',
      available_date: editingPost.available_date ?? '',
      deposit: editingPost.deposit != null ? editingPost.deposit / 10000 : 0,
      monthly_rent: editingPost.monthly_rent != null ? editingPost.monthly_rent / 10000 : 0,
      maintenance_fee: editingPost.maintenance_fee != null ? editingPost.maintenance_fee / 10000 : 0,
    });
    setDistance(editingPost.distance_from_ssafy_meters);
    setSelectedOptions(editingPost.included_options ?? []);
    setExistingImages(
      [...editingPost.images]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((image) => ({ id: image.id, url: image.url })),
    );
    setImageFiles([]);
    setPreviewUrls([]);
  }, [editingPost, isEdit, navigate, reset]);

  const mutation = useMutation({
    mutationFn: async ({ values, consent }: { values: PostFormValues; consent: boolean }) => {
      const formData = new FormData();
      appendPostFormFields(formData, values, selectedOptions, consent);

      if (isEdit && editPostId) {
        formData.append(
          'retained_image_ids',
          existingImages.map((image) => image.id).join(','),
        );
        imageFiles.slice(0, MAX_IMAGES).forEach((file) => formData.append('images', file));
        return (await api.patch<PostDetail>(`/posts/${editPostId}`, formData)).data;
      }

      imageFiles.slice(0, MAX_IMAGES).forEach((file) => formData.append('images', file));
      return (await api.post<{ id: number }>('/posts', formData)).data;
    },
    onSuccess: (result) => {
      const id = 'id' in result ? result.id : editPostId;
      navigate(id ? `/posts/${id}` : '/my-posts');
    },
    onError: (error) => {
      const message = readApiErrorMessage(error, isEdit);
      if (/이미지|image|upload|파일/i.test(message)) {
        setImageUploadError(true);
        setSubmitError(null);
        return;
      }
      setImageUploadError(false);
      setSubmitError(message);
    },
  });

  const submit = (values: PostFormValues) => {
    if (!isEdit && values.category === 'ROOM') {
      setShowConsent(true);
      return;
    }
    mutation.mutate({ values, consent: editingPost?.landlord_consent_checked ?? false });
  };

  const onValidSubmit = (values: PostFormValues) => {
    setFormError(null);
    setSubmitError(null);
    setImageUploadError(false);
    submit(values);
  };

  const onInvalidSubmit = () => {
    setFormError('필수 항목을 모두 입력해주세요.');
  };

  async function fetchAddressGeocode(address: string) {
    const query = address.trim();
    if (!query) return;

    setAddressLoading(true);
    setAddressError(null);
    try {
      const response = await api.get<GeocodeResult>('/geocode', { params: { address: query } });
      setAddressGeocode(response.data);
      setAddressQuery(response.data.address);
    } catch {
      setAddressGeocode(null);
      setAddressError('주소를 찾을 수 없습니다. 다시 입력해주세요.');
    } finally {
      setAddressLoading(false);
    }
  }

  function openAddressModal() {
    const address = getValues('address')?.trim() ?? '';
    if (!address) {
      setFormError('주소를 입력한 뒤 주소 확인을 눌러주세요.');
      return;
    }
    setFormError(null);
    setAddressQuery(address);
    setAddressGeocode(null);
    setAddressError(null);
    setShowAddressModal(true);
    void fetchAddressGeocode(address);
  }

  function confirmAddress(result: GeocodeResult) {
    setValue('address', result.address);
    setDistance(result.distance_from_ssafy_meters);
    setShowAddressModal(false);
  }

  const combinedPreviewUrls = [...existingImages.map((image) => image.url), ...previewUrls];
  const totalImageCount = existingImages.length + imageFiles.length;

  function openImagePicker() {
    if (totalImageCount >= MAX_IMAGES) return;
    fileInputRef.current?.click();
  }

  function handleImagesChange(files: FileList | null) {
    const incoming = Array.from(files ?? []);
    if (!incoming.length) return;

    const remaining = MAX_IMAGES - totalImageCount;
    const nextFiles = [...imageFiles, ...incoming.slice(0, remaining)];

    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setImageFiles(nextFiles);
    setPreviewUrls(nextFiles.map((file) => URL.createObjectURL(file)));
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function removeImage(index: number) {
    if (index < existingImages.length) {
      setExistingImages((current) => current.filter((_, i) => i !== index));
      return;
    }

    const newIndex = index - existingImages.length;
    const nextFiles = imageFiles.filter((_, i) => i !== newIndex);
    const nextUrls = previewUrls.filter((_, i) => i !== newIndex);
    URL.revokeObjectURL(previewUrls[newIndex]);
    setImageFiles(nextFiles);
    setPreviewUrls(nextUrls);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function toggleOption(option: string) {
    setSelectedOptions((current) =>
      current.includes(option) ? current.filter((item) => item !== option) : [...current, option],
    );
  }

  if (isEdit && isLoadingPost) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-[#64748b]">
        게시글을 불러오는 중입니다.
      </main>
    );
  }

  if (isEdit && !isLoadingPost && !editingPost) {
    return (
      <main className="mx-auto max-w-[860px] p-6">
        <p className="text-lg font-semibold">게시글을 찾을 수 없습니다.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] text-[#111827]">
      <header className={SUBPAGE_HEADER}>
        <div className={FORM_PAGE_HEADER_INNER}>
          <button
            aria-label="뒤로 가기"
            className="flex size-10 items-center justify-center rounded-md text-[#111827] transition hover:bg-[#eef4ff]"
            onClick={() => (isEdit ? navigate('/my-posts') : navigate(-1))}
            type="button"
          >
            <ChevronLeft aria-hidden="true" className="size-6" />
          </button>
          <h1 className="text-lg font-bold md:text-xl">{isEdit ? '게시글 수정' : '게시글 등록'}</h1>
          {!isEdit ? (
            <button className="text-sm font-semibold text-[#64748b] transition hover:text-[#2563eb] md:text-base" type="button">
              임시저장
            </button>
          ) : (
            <span className="w-12" />
          )}
        </div>
      </header>

      <form
        className="mx-auto max-w-[860px] px-4 pb-28 pt-4 md:pb-10 md:pt-6"
        onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)}
      >
        <input type="hidden" {...register('category')} />

        {isDesktop ? (
          <div>
          <FormCard title="카테고리">
            {isEdit ? (
              <p className="text-sm font-semibold text-[#111827]">
                {categories.find((item) => item.value === category)?.label ?? category}
              </p>
            ) : (
              <CategoryTabs category={category} onChange={(value) => setValue('category', value)} />
            )}
          </FormCard>

          <ImageUploadSection
            className="mt-4"
            imageCount={totalImageCount}
            label="이미지 등록"
            onAdd={openImagePicker}
            canAddMore={totalImageCount < MAX_IMAGES}
            onRemove={removeImage}
            previewUrls={combinedPreviewUrls}
            variant="desktop"
          />

          <FormCard className="mt-4" title={undefined}>
            <Field label="제목">
              <input
                className={inputClass}
                placeholder="제목을 입력하세요"
                {...register('title', { required: true })}
              />
            </Field>
            {category !== 'ROOM' && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="가격">
                <div className="relative">
                  <input
                    className={`${inputClass} pr-10`}
                    inputMode="numeric"
                    placeholder="가격을 입력하세요"
                    type="number"
                    {...register('price', { valueAsNumber: true })}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-[#64748b]">
                    원
                  </span>
                </div>
              </Field>
              <Field label="위치">
                <div className="relative">
                  <input
                    className={`${inputClass} pr-10`}
                    placeholder="동네 이름을 입력하세요"
                    {...register('location', { required: true })}
                  />
                  <MapPin aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-[#64748b]" />
                </div>
              </Field>
            </div>
            )}
            <Field className="mt-4" label="설명">
              <textarea
                className={`${inputClass} min-h-[140px] resize-y py-3`}
                placeholder="물품 상태, 구매 시기, 사용감, 층수 등을 자세히 적어주세요."
                {...register('description', { required: true })}
              />
            </Field>
          </FormCard>

          {category === 'ROOM' && (
            <FormCard className="mt-4" title="상세 정보 (원룸)">
              <Field label="주소">
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    placeholder="도로명/지번 주소를 검색하세요"
                    {...register('address', { required: true })}
                  />
                  <button
                    className="shrink-0 rounded-md border border-[#2563eb] bg-white px-4 py-2 text-sm font-semibold text-[#2563eb] transition hover:bg-[#eef4ff]"
                    onClick={openAddressModal}
                    type="button"
                  >
                    주소 확인
                  </button>
                </div>
                {distance != null && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#ccfbf1] px-3 py-1 text-sm font-medium text-[#0f766e]">
                    <Footprints aria-hidden="true" className="size-4" />
                    교육장까지 {formatDistance(distance)}
                  </p>
                )}
                <input
                  className={`${inputClass} mt-3`}
                  placeholder="상세 주소를 입력하세요 (동, 호수 등)"
                  {...register('detail_address')}
                />
              </Field>

              <Field className="mt-4" label="동네 이름 (목록 표시용)">
                <div className="relative">
                  <input
                    className={`${inputClass} pr-10`}
                    placeholder="예: 인동, 황상동"
                    {...register('location', { required: true })}
                  />
                  <MapPin aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-[#64748b]" />
                </div>
              </Field>

              <Field className="mt-4" label="입주 가능일">
                <div className="relative">
                  <input className={inputClass} type="date" {...register('available_date')} />
                  <Calendar
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-[#64748b]"
                  />
                </div>
              </Field>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <ManwonField label="보증금" {...register('deposit', { valueAsNumber: true })} />
                <ManwonField label="월세" {...register('monthly_rent', { valueAsNumber: true })} />
                <ManwonField label="관리비" {...register('maintenance_fee', { valueAsNumber: true })} />
              </div>

              <div className="mt-5">
                <p className="text-sm font-bold text-[#111827]">옵션 정보</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {roomOptions.map(({ id, label, icon: Icon }) => {
                    const active = selectedOptions.includes(id);
                    return (
                      <button
                        key={id}
                        className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition ${
                          active
                            ? 'border-[#2563eb] bg-[#eef4ff] text-[#2563eb]'
                            : 'border-[#e2e8f0] bg-white text-[#64748b] hover:border-[#cbd5e1]'
                        }`}
                        onClick={() => toggleOption(id)}
                        type="button"
                      >
                        <Icon aria-hidden="true" className="size-4" />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </FormCard>
          )}
          </div>
        ) : (
          <div>
          <ImageUploadSection
            imageCount={totalImageCount}
            label="사진 등록"
            onAdd={openImagePicker}
            canAddMore={totalImageCount < MAX_IMAGES}
            onRemove={removeImage}
            previewUrls={combinedPreviewUrls}
            variant="mobile"
          />

          <FormCard className="mt-4">
            <Field label="카테고리">
              {isEdit ? (
                <p className="text-sm font-semibold text-[#111827]">
                  {categories.find((item) => item.value === category)?.label ?? category}
                </p>
              ) : (
                <CategoryTabs category={category} onChange={(value) => setValue('category', value)} variant="mobile" />
              )}
            </Field>

            {category === 'ROOM' && (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <ManwonField label="보증금 (만원)" {...register('deposit', { valueAsNumber: true })} />
                  <ManwonField label="월세 (만원)" {...register('monthly_rent', { valueAsNumber: true })} />
                </div>
                <ManwonField label="관리비 (만원)" {...register('maintenance_fee', { valueAsNumber: true })} />
              </div>
            )}
          </FormCard>

          <FormCard className="mt-4">
            <Field label="제목">
              <input
                className={inputClass}
                placeholder="구미 캠퍼스 인근 깔끔한 원룸 양도합니다"
                {...register('title', { required: true })}
              />
            </Field>
            <Field className="mt-4" label="상세 설명">
              <textarea
                className={`${inputClass} min-h-[120px] resize-y py-3`}
                placeholder="양도 사유와 옵션, 주변 편의시설 등 상세 내용을 적어주세요."
                {...register('description', { required: true })}
              />
            </Field>

            {category !== 'ROOM' && (
              <div className="mt-4 space-y-4">
                <Field label="가격">
                  <div className="relative">
                    <input
                      className={`${inputClass} pr-10`}
                      inputMode="numeric"
                      placeholder="가격을 입력하세요"
                      type="number"
                      {...register('price', { valueAsNumber: true })}
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-[#64748b]">
                      원
                    </span>
                  </div>
                </Field>
                <Field label="위치">
                  <div className="relative">
                    <input
                      className={`${inputClass} pr-10`}
                      placeholder="동네 이름을 입력하세요"
                      {...register('location', { required: true })}
                    />
                    <MapPin aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-[#64748b]" />
                  </div>
                </Field>
              </div>
            )}
          </FormCard>

          {category === 'ROOM' && (
            <>
              <section className="mt-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-bold">위치 설정</h2>
                  {distance != null && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#eef4ff] px-3 py-1 text-xs font-semibold text-[#2563eb]">
                      <MapPin aria-hidden="true" className="size-3.5" />
                      캠퍼스 도보 5분
                    </span>
                  )}
                </div>
                <div className="relative mt-3 overflow-hidden rounded-lg border border-[#e2e8f0] bg-[#e2e8f0]">
                  <div className="flex min-h-[180px] flex-col items-center justify-center bg-gradient-to-b from-[#dbeafe] to-[#e2e8f0] px-4 py-8">
                    <MapPin aria-hidden="true" className="size-8 text-[#64748b]" />
                    <button
                      className="mt-4 rounded-md border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-semibold text-[#111827] shadow-sm"
                      onClick={openAddressModal}
                      type="button"
                    >
                      주소 확인
                    </button>
                  </div>
                  <input
                    className={`${inputClass} rounded-none border-x-0 border-b-0 border-t border-[#e2e8f0] bg-white`}
                    placeholder="도로명/지번 주소를 검색하세요"
                    {...register('address', { required: true })}
                  />
                </div>
                <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#64748b]">
                  <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  거래 희망 장소를 선택하면 신뢰도가 높아집니다.
                </p>
                <input
                  className={`${inputClass} mt-3`}
                  placeholder="상세 주소 (동, 호수)"
                  {...register('detail_address')}
                />
                <input className="mt-3 w-full" type="date" {...register('available_date')} />
                <input
                  className={`${inputClass} mt-3`}
                  placeholder="동네 이름 (목록 표시용)"
                  {...register('location', { required: true })}
                />
              </section>

              <FormCard className="mt-4" title="거래 조건">
                <div className="grid grid-cols-2 gap-3">
                  <CheckboxCard
                    checked={transferNegotiable}
                    label="양도 협의 가능"
                    onChange={setTransferNegotiable}
                  />
                  <CheckboxCard checked={petsAllowed} label="반려동물 가능" onChange={setPetsAllowed} />
                </div>
              </FormCard>
            </>
          )}
          </div>
        )}

        <input
          ref={fileInputRef}
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          multiple
          onChange={(event) => handleImagesChange(event.target.files)}
          type="file"
        />

        {imageUploadError && (
          <StatusStatePreset
            className="mt-4"
            compact
            onAction={() => {
              setImageUploadError(false);
              openImagePicker();
            }}
            preset="imageUploadFailed"
          />
        )}

        {formError && <p className="mt-4 text-sm text-red-600">{formError}</p>}
        {submitError && !imageUploadError && (
          <p className="mt-4 text-sm text-red-600">{submitError}</p>
        )}

        <div className={`${MOBILE_STICKY_FOOTER} md:static md:mt-8 md:border-0 md:bg-transparent md:p-0`}>
          <button
            className="flex h-12 w-full items-center justify-center rounded-lg bg-[#2563eb] text-base font-bold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:bg-[#93c5fd]"
            disabled={mutation.isPending}
            type="submit"
          >
            {mutation.isPending ? (isEdit ? '저장 중…' : '등록 중…') : isEdit ? '수정 완료' : '등록하기'}
          </button>
          <p className="mt-2 hidden text-center text-xs text-[#64748b] md:block">
            등록 시 커뮤니티 이용약관에 동의한 것으로 간주됩니다.
          </p>
        </div>
      </form>

      {showAddressModal && (
        <AddressConfirmModal
          error={addressError}
          geocode={addressGeocode}
          loading={addressLoading}
          onClose={() => setShowAddressModal(false)}
          onConfirm={confirmAddress}
          onQueryChange={setAddressQuery}
          onReset={() => {
            setAddressQuery('');
            setAddressGeocode(null);
            setAddressError(null);
          }}
          onSearch={() => void fetchAddressGeocode(addressQuery)}
          query={addressQuery}
        />
      )}

      {showConsent && (
        <ConsentModal
          onCancel={() => setShowConsent(false)}
          onConfirm={() => {
            setShowConsent(false);
            setSubmitError(null);
            mutation.mutate({ values: getValues(), consent: true });
          }}
        />
      )}
    </main>
  );
}

function CategoryTabs({
  category,
  onChange,
  variant = 'desktop',
}: {
  category: PostCategory;
  onChange: (value: PostCategory) => void;
  variant?: 'desktop' | 'mobile';
}) {
  const isMobile = variant === 'mobile';

  return (
    <div
      className={`flex gap-1 rounded-md p-1 ${
        isMobile ? 'bg-[#eef4ff]' : 'border border-[#e2e8f0] bg-[#f1f5f9]'
      }`}
      role="tablist"
    >
      {categories.map((item) => {
        const active = category === item.value;
        return (
          <button
            key={item.value}
            aria-selected={active}
            className={`flex flex-1 items-center justify-center rounded-md px-3 py-2.5 text-sm font-semibold transition ${
              active
                ? isMobile
                  ? 'bg-[#2563eb] text-white shadow-sm'
                  : 'border border-[#cbd5e1] bg-white text-[#2563eb] shadow-sm'
                : 'text-[#64748b] hover:text-[#2563eb]'
            }`}
            onClick={() => onChange(item.value)}
            role="tab"
            type="button"
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

function readApiErrorMessage(error: unknown, isEdit = false) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return '서버에 연결할 수 없습니다. 백엔드가 실행 중인지 확인해 주세요. (docker compose up)';
    }
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail.map((item) => item?.msg ?? String(item)).join(', ');
    }
    if (error.response?.status === 401) {
      return '로그인이 필요합니다. 먼저 로그인해 주세요.';
    }
    if (error.response?.status === 502) {
      return '지도 API 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.';
    }
  }
  return isEdit
    ? '수정에 실패했습니다. 입력값과 서버 설정을 확인하세요.'
    : '등록에 실패했습니다. 입력값과 서버 설정을 확인하세요.';
}

function ImageUploadSection({
  label,
  imageCount,
  previewUrls,
  onAdd,
  onRemove,
  canAddMore,
  variant,
  className,
}: {
  label: string;
  imageCount: number;
  previewUrls: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  canAddMore: boolean;
  variant: 'desktop' | 'mobile';
  className?: string;
}) {
  const slots = Array.from({ length: MAX_IMAGES }, (_, index) => previewUrls[index] ?? null);

  return (
    <section className={className}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#111827] md:text-base">{label}</h2>
        <span className="text-sm font-medium text-[#64748b]">
          {imageCount}/{MAX_IMAGES}
        </span>
      </div>
      <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
        {canAddMore && (
          <button
            className={`flex shrink-0 flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#cbd5e1] bg-white text-[#64748b] transition hover:border-[#2563eb] hover:text-[#2563eb] ${
              variant === 'mobile' ? 'size-[88px]' : 'size-24'
            }`}
            onClick={onAdd}
            type="button"
          >
            {variant === 'mobile' ? (
              <>
                <Camera aria-hidden="true" className="size-6" />
                <span className="mt-1 text-xs font-medium">사진 추가</span>
              </>
            ) : (
              <Plus aria-hidden="true" className="size-7" />
            )}
          </button>
        )}
        {slots.map((url, index) =>
          url ? (
            <div key={url} className={`relative shrink-0 overflow-hidden rounded-lg ${variant === 'mobile' ? 'size-[88px]' : 'size-24'}`}>
              <img alt="" className="size-full object-cover" src={url} />
              <button
                className="absolute right-1 top-1 rounded bg-black/50 px-1.5 py-0.5 text-xs text-white"
                onClick={() => onRemove(index)}
                type="button"
              >
                삭제
              </button>
            </div>
          ) : (
            <div
              key={`empty-${index}`}
              className={`flex shrink-0 items-center justify-center rounded-lg bg-[#e2e8f0] text-[#94a3b8] ${
                variant === 'mobile' ? 'size-[88px]' : 'size-24'
              }`}
            >
              <ImageIcon aria-hidden="true" className="size-7" />
            </div>
          ),
        )}
      </div>
    </section>
  );
}

function FormCard({
  title,
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-[#e2e8f0] bg-white p-4 shadow-sm md:p-5 ${className ?? ''}`}>
      {title && <h2 className="mb-4 text-base font-bold text-[#111827]">{title}</h2>}
      {children}
    </section>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className ?? ''}`}>
      <span className="mb-2 block text-sm font-bold text-[#111827]">{label}</span>
      {children}
    </label>
  );
}

function ManwonField({ label, ...inputProps }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label}>
      <div className="relative">
        <input className={`${inputClass} pr-14`} inputMode="numeric" placeholder="0" type="number" {...inputProps} />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-[#64748b]">만원</span>
      </div>
    </Field>
  );
}

function CheckboxCard({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      className={`flex items-center gap-2 rounded-lg border px-3 py-3 text-left text-sm font-medium transition ${
        checked ? 'border-[#2563eb] bg-[#eef4ff] text-[#2563eb]' : 'border-[#e2e8f0] bg-[#f8fafc] text-[#111827]'
      }`}
      onClick={() => onChange(!checked)}
      type="button"
    >
      <span
        className={`flex size-5 shrink-0 items-center justify-center rounded border ${
          checked ? 'border-[#2563eb] bg-[#2563eb] text-white' : 'border-[#cbd5e1] bg-white'
        }`}
      >
        {checked && '✓'}
      </span>
      {label}
    </button>
  );
}

function splitAddressDisplay(address: string) {
  const parenMatch = address.match(/^(.+?)\s*(\([^)]+\))\s*$/);
  if (parenMatch) {
    return { main: parenMatch[1].trim(), sub: parenMatch[2] };
  }
  if (address.includes('인동')) {
    return { main: address, sub: '(황상동)' };
  }
  return { main: address, sub: undefined as string | undefined };
}

function AddressConfirmModal({
  query,
  geocode,
  loading,
  error,
  onQueryChange,
  onSearch,
  onReset,
  onClose,
  onConfirm,
}: {
  query: string;
  geocode: GeocodeResult | null;
  loading: boolean;
  error: string | null;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onReset: () => void;
  onClose: () => void;
  onConfirm: (result: GeocodeResult) => void;
}) {
  const display = geocode ? splitAddressDisplay(geocode.address) : null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        aria-labelledby="address-modal-title"
        aria-modal="true"
        className="flex w-full max-w-[520px] flex-col overflow-hidden rounded-lg border border-[#e2e8f0] bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-4">
          <h2 className="text-lg font-bold text-[#111827]" id="address-modal-title">
            주소를 확인해주세요
          </h2>
          <button
            aria-label="닫기"
            className="flex size-9 items-center justify-center rounded-md text-[#64748b] transition hover:bg-[#eef4ff] hover:text-[#111827]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div className="px-5 py-5">
          <label className="block">
            <span className="text-sm font-semibold text-[#64748b]">주소 검색</span>
            <span className="relative mt-2 flex">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-[#94a3b8]" />
              <input
                className={`${inputClass} pl-10`}
                onChange={(event) => onQueryChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    onSearch();
                  }
                }}
                placeholder="도로명/지번 주소를 검색하세요"
                value={query}
              />
            </span>
          </label>

          {loading && <p className="mt-4 text-sm text-[#64748b]">주소를 확인하는 중입니다.</p>}
          {error && !loading && (
            <StatusStatePreset
              className="mt-4"
              compact
              onAction={onSearch}
              preset="addressLookupFailed"
            />
          )}

          {geocode && display && !loading && (
            <div className="mt-4 rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] p-4">
              <div className="flex gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-[#2563eb]">
                  <MapPin aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#111827]">{display.main}</p>
                  {display.sub && <p className="mt-0.5 text-sm text-[#111827]">{display.sub}</p>}
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#14b8a6] px-3 py-1.5 text-sm font-bold text-white">
                    <Footprints aria-hidden="true" className="size-4" />
                    교육장까지 {formatDistance(geocode.distance_from_ssafy_meters)}
                  </p>
                </div>
              </div>
              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#64748b]">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                거리는 참고용이며 실제 이동 시간은 달라질 수 있습니다.
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-3 border-t border-[#e2e8f0] bg-[#f8fafc] px-5 py-4">
          <button
            className="flex h-11 flex-1 items-center justify-center rounded-lg bg-[#eef4ff] text-sm font-bold text-[#2563eb] transition hover:bg-[#dbeafe]"
            onClick={onReset}
            type="button"
          >
            다시 입력
          </button>
          <button
            className="flex h-11 flex-1 items-center justify-center rounded-lg bg-[#2563eb] text-sm font-bold text-white transition hover:bg-[#1d4ed8] disabled:bg-[#93c5fd]"
            disabled={!geocode || loading}
            onClick={() => geocode && onConfirm(geocode)}
            type="button"
          >
            이 주소 사용
          </button>
        </div>
      </div>
    </div>
  );
}

function ConsentModal({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
      onClick={onCancel}
      role="presentation"
    >
      <div
        aria-labelledby="consent-modal-title"
        aria-modal="true"
        className="w-full max-w-[400px] rounded-lg border border-[#e2e8f0] bg-white px-6 pb-6 pt-8 shadow-xl sm:max-w-[480px]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="flex justify-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#fef3c7] text-[#f59e0b]">
            <Info aria-hidden="true" className="size-6 stroke-[2.5]" />
          </div>
        </div>
        <h2 className="mt-5 text-center text-lg font-bold leading-snug text-[#111827] sm:text-xl" id="consent-modal-title">
          원룸 인수 등록 전 확인이 필요해요.
        </h2>
        <p className="mt-4 text-center text-sm leading-relaxed text-[#64748b]">
          임대차 계약에 따라 제3자에게 방을 인도하거나 승계하려면 집주인 또는 관리자의 사전 동의가 필요할 수 있습니다.
          집주인/관리자에게 양도 가능 여부를 확인했나요?
        </p>
        <div className="mt-8 space-y-3">
          <button
            className="flex h-12 w-full items-center justify-center rounded-lg bg-[#2563eb] text-base font-bold text-white transition hover:bg-[#1d4ed8]"
            onClick={onConfirm}
            type="button"
          >
            확인했어요
          </button>
          <button
            className="flex h-12 w-full items-center justify-center rounded-lg border border-[#e2e8f0] bg-[#f8fafc] text-base font-semibold text-[#64748b] transition hover:bg-[#eef4ff] hover:text-[#475569]"
            onClick={onCancel}
            type="button"
          >
            아직 확인 전
          </button>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  'w-full rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2.5 text-sm text-[#111827] outline-none transition placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:bg-white focus:ring-2 focus:ring-[#2563eb]/15';
