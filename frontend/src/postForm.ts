import type { PostCategory } from './api';

export const MAX_POST_IMAGES = 5;

export type PostFormValues = {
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
};

/** 원룸: 목록·검색용 location은 주소 입력값으로 채움 */
export function roomLocationFromAddress(
  address?: string,
  detailAddress?: string,
  fallbackLocation?: string,
): string {
  const base = address?.trim() ?? '';
  const detail = detailAddress?.trim() ?? '';
  if (base && detail) return `${base} ${detail}`;
  if (base) return base;
  if (detail) return detail;
  return fallbackLocation?.trim() ?? '';
}

export function appendPostFormFields(
  formData: FormData,
  values: PostFormValues,
  selectedOptions: string[],
  consent: boolean,
) {
  const price =
    values.category === 'ROOM' ? (values.monthly_rent ?? 0) * 10000 : values.price;

  const location =
    values.category === 'ROOM'
      ? roomLocationFromAddress(values.address, values.detail_address, values.location)
      : values.location;

  const payload: Record<string, string | number | boolean> = {
    category: values.category,
    title: values.title,
    price,
    location,
    description: values.description,
    landlord_consent_checked: consent,
  };

  if (values.category === 'ROOM') {
    payload.address = values.address ?? '';
    payload.detail_address = values.detail_address ?? '';
    if (values.available_date) payload.available_date = values.available_date;
    if (values.deposit != null) payload.deposit = values.deposit * 10000;
    if (values.monthly_rent != null) payload.monthly_rent = values.monthly_rent * 10000;
    if (values.maintenance_fee != null) payload.maintenance_fee = values.maintenance_fee * 10000;
    if (selectedOptions.length) payload.included_options = JSON.stringify(selectedOptions);
  }

  Object.entries(payload).forEach(([key, value]) => {
    if (value === '' || value == null) return;
    formData.append(key, String(value));
  });
}
