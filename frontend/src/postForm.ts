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

export function appendPostFormFields(
  formData: FormData,
  values: PostFormValues,
  selectedOptions: string[],
  consent: boolean,
) {
  const price =
    values.category === 'ROOM' ? (values.monthly_rent ?? 0) * 10000 : values.price;

  const payload: Record<string, string | number | boolean> = {
    category: values.category,
    title: values.title,
    price,
    location: values.location,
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
