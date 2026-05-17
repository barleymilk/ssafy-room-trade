import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    kakao: any;
  }
}

const SDK_SRC = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${import.meta.env.VITE_KAKAO_MAP_KEY}&libraries=services&autoload=false`;

function loadKakaoSdk(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.kakao?.maps) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SDK_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => window.kakao.maps.load(() => resolve()));
      return;
    }
    const script = document.createElement('script');
    script.src = SDK_SRC;
    script.async = true;
    script.onload = () => window.kakao.maps.load(() => resolve());
    script.onerror = () => reject(new Error('Kakao SDK load failed'));
    document.head.appendChild(script);
  });
}

interface KakaoMapProps {
  address: string;
  label?: string;
  height?: number;
}

export function KakaoMap({ address, label, height = 280 }: KakaoMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadKakaoSdk()
      .then(() => {
        if (cancelled || !containerRef.current) return;
        const { kakao } = window;

        // 기본 좌표 (구미 SSAFY 근방 fallback)
        const fallback = new kakao.maps.LatLng(36.1195, 128.3446);
        const map = new kakao.maps.Map(containerRef.current, {
          center: fallback,
          level: 4,
        });

        const geocoder = new kakao.maps.services.Geocoder();
        const handle = (lat: number, lng: number) => {
          const pos = new kakao.maps.LatLng(lat, lng);
          map.setCenter(pos);
          const marker = new kakao.maps.Marker({ position: pos, map });
          if (label) {
            const info = new kakao.maps.InfoWindow({
              content: `<div style="padding:6px 10px;font-size:12px;font-weight:600;">${label}</div>`,
            });
            info.open(map, marker);
          }
        };

        geocoder.addressSearch(address, (result: any[], status: string) => {
          if (status === kakao.maps.services.Status.OK && result[0]) {
            handle(Number(result[0].y), Number(result[0].x));
          } else {
            // 주소 검색 실패 시 키워드 검색으로 폴백
            const places = new kakao.maps.services.Places();
            places.keywordSearch(address, (data: any[], s: string) => {
              if (s === kakao.maps.services.Status.OK && data[0]) {
                handle(Number(data[0].y), Number(data[0].x));
              }
            });
          }
        });
      })
      .catch((e) => console.error(e));

    return () => {
      cancelled = true;
    };
  }, [address, label]);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden rounded-lg border border-[#e2e8f0]"
      style={{ height }}
    />
  );
}