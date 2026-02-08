// ============================================
// 사용자 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

// 회원 탈퇴 응답
// ApiResponse<UserWithdrawResponse>의 data 필드
export interface UserWithdrawResponse {
  userId: number; // int64
  occurredAt: string;
}


// 내 정보 조회 응답
// ApiResponse<UserMeResponse>의 data 필드
export interface UserMeResponse extends UserMePatchResponse {
    loginId: string;
    email?: string;
    provider: string;
    mainCardId?: number; // int64
    deviceUuid?: string;
    isAdmin: boolean;
    profileImageUrl?: string;
}


// 내 정보 수정
// USER-02 내 정보 수정 요청
// 수정할 필드만 전달하면 해당 값만 반영한다.
// 근데 프론트에서 수정하려할때 내 정보 미리 다 채워둘듯?
export interface UserMePatchRequest {
    name?: string;
    phoneNumber?: string;
    deviceUuid?: string;
    profileImageUrl?: string;
}


// 내 정보 수정 응답
// ApiResponse<UserMePatchResponse>의 data 필드
export interface UserMePatchResponse {
    userId: number; // int64
    name: string;
    phoneNumber?: string;
    profileImageUrl?: string;
    occurredAt: string;
}