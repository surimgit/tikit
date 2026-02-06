// @ts-ignore
import axios from 'axios/dist/axios.min.js';
import { API_BASE_URL } from '@/config/api';
import { getAccessToken } from '@/auth/tokenStorage';

const chatClient = axios.create({
    baseURL: `${API_BASE_URL}/api/v1`, //image api도 불러오기 위해 baseURL 수정
    headers: { 'Content-Type': 'application/json' },
});

// 요청 인터셉터: 모든 요청에 자동으로 토큰 추가
chatClient.interceptors.request.use(
    async (config: any) => {
        const token = await getAccessToken();

        console.log(`📡 [API 요청] ${config.method?.toUpperCase()} ${config.url}`);
        console.log(`🔑 [토큰 확인] ${token ? '토큰 있음 (Bearer ...)' : '❌ 토큰 없음 (null)'}`);

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: any) => Promise.reject(error),
);

export const chatApi = {
    // 1. 내 채팅방 목록 조회
    getMyRooms: async (myCardId: number) => {
        const response = await chatClient.get(`/chat/rooms`, {
            params: { myCardId },
        });
        return response.data.data;
    },

    // 2. 채팅방 생성
    createRoom: async (name: string, myCardId: number) => {
        const token = await getAccessToken();
        const response = await chatClient.post(`/chat/room`, null, {
            params: { name, myCardId },
        });
        return response.data.data;
    },

    // 3. 채팅 내역 조회
    getMessages: async (roomId: number, myCardId: number, lastMessageId?: number, size: number = 40) => {
        const response = await chatClient.get(`chat/room/${roomId}/messages`, {
            params: { myCardId, lastMessageId, size },
        });
        return response.data.data;
    },

    // 4. 이미지 업로드
    uploadImage: async (file: any) => {
        const formData = new FormData();
        formData.append('file', {
            uri: file.uri,
            type: file.type || 'image/jpeg',
            name: file.fileName || 'upload.jpg',
        } as any);

        const response = await chatClient.post('/images/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data.data;
    },

    // 5. 채팅방 이름 변경
    updateRoomName: async (roomId: number, name: string) => {
        const response = await chatClient.patch(`chat/room/${roomId}`, { name });
        return response.data.data;
    },

    // 6. 초대 가능 인원 목록 조회
    getInviteCandidates: async (roomId: number, myCardId: number) => {
        const response = await chatClient.get(`chat/room/${roomId}/invite-candidates`, {
            params: { myCardId },
        });
        return response.data.data;
    },

    // 7. 유저 초대
    inviteUsers: async (roomId: number, myCardId: number, targetCardIds: number[]) => {
        const response = await chatClient.post(`chat/room/${roomId}/invite`, {
            myCardId,
            targetCardIds,
        });
        return response.data;
    },
};
