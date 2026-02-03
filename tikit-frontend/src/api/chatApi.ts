import axios from 'axios/dist/browser/axios.cjs';
import { API_BASE_URL } from '@/config/api';
import { getAccessToken } from '@/auth/tokenStorage';

const chatClient = axios.create({
  baseURL: `${API_BASE_URL}/api/v1/chat`,
  headers: { 'Content-Type': 'application/json' },
});

// 요청 인터셉터: 모든 요청에 자동으로 토큰 추가
chatClient.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const chatApi = {
  getRooms: async () => {
    const response = await chatClient.get('/rooms');
    return response.data;
  },

  getMessages: async (roomId: number) => {
    const response = await chatClient.get(`/rooms/${roomId}/messages`);
    return response.data;
  },

  sendMessage: async (roomId: number, message: string) => {
    const response = await chatClient.post('/message', { roomId, message });
    return response.data;
  }
};