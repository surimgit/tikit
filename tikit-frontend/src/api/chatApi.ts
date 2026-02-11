// @ts-ignore
import axios from 'axios/dist/axios.min.js';
import { API_BASE_URL } from '@/config/api';
import { getAccessToken } from '@/auth/tokenStorage';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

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
    // 4. 이미지 업로드 (expo-file-system 적용 버전)
    uploadImage: async (file: any) => {
        const token = await getAccessToken();
        const url = `${API_BASE_URL}/api/v1/images/upload`;
        
        // 안드로이드 경로 보정 (expo-file-system은 file:// 있어도 잘 되지만 안전하게)
        const uri = Platform.OS === 'android' ? file.uri : file.uri.replace('file://', '');

        console.log('🚀 [Upload] 시작:', uri);

        try {
            // 🔥 FileSystem.uploadAsync 사용 (fetch 대신 네이티브 업로더 사용)
            const response = await FileSystem.uploadAsync(url, uri, {
                fieldName: 'file', // 백엔드 @RequestPart("file") 이름과 일치해야 함
                httpMethod: 'POST',
                uploadType: FileSystem.FileSystemUploadType.MULTIPART,
                headers: {
                    Authorization: `Bearer ${token}`,
                    // Content-Type은 자동으로 설정됨
                },
            });

            console.log('✅ [Upload] 응답 상태:', response.status);
            console.log('✅ [Upload] 응답 본문:', response.body);

            if (response.status !== 200) {
                throw new Error(`Upload failed with status ${response.status}: ${response.body}`);
            }

            // 응답 파싱
            // expo-file-system의 response.body는 문자열(String)로 옵니다. JSON 변환 필요!
            const json = JSON.parse(response.body);
            
            // ImageController가 { url: "..." } 형태로 주므로 그대로 리턴
            return json;

        } catch (e: any) {
            console.error('❌ [Upload] 에러 발생:', e);
            throw e;
        }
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

    // 7. 현재 참여자 목록 조회
    getParticipants: async (roomId: number) => {
        const response = await chatClient.get(`chat/room/${roomId}/participants`);
        return response.data.data;
    },

    // 8. 유저 초대
    inviteUsers: async (roomId: number, myCardId: number, targetCardIds: number[]) => {
        const response = await chatClient.post(`chat/room/${roomId}/invite`, {
            myCardId,
            targetCardIds,
        });
        return response.data;
    },

    // 9. 채팅방 나가기
    leaveRoom: async (roomId: number, myCardId: number) => {
        const response = await chatClient.post(`chat/room/${roomId}/leave`, null, {
            params: { myCardId },
        });
        return response.data;
    },
};
