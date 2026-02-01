// src/hooks/useAddress.ts
import { useState } from 'react';

const KAKAO_KEY = 'YOUR_KAKAO_REST_API_KEY'; // 실제 키 입력

export const useAddress = () => {
  const [address, setAddress] = useState(''); // 현재 위치의 주소

  const getAddress = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${lng}&y=${lat}&input_coord=WGS84`,
        { headers: { Authorization: `KakaoAK ${KAKAO_KEY}` } }
      );
      const data = await res.json();
      
      if (data.documents?.[0]?.road_address?.building_name) {
        setAddress(data.documents[0].road_address.building_name);
      } else {
        setAddress(data.documents?.[0]?.address?.address_name || '주소 없음');
      }
    } catch (e) {
      console.error(e);
    }
  };

  return { address, getAddress };
};