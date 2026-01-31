// 알림 전체 삭제
export interface NotificationDeleteAllRequest {
	upToOccurredAt: string;	// date-time
}


export interface NotificationDeleteAllResponse {
  deletedCount: number;	// int32
	appliedUpToOccurredAt?: string;
	serverTime: string;
}


// 알림 목록 조회
export interface ViewNotificationsParams {
	lastNotificationId?: number; // 없으면 최신부터
	size?: number;               // 기본값 20
}


// 알림 목록 아이템
export interface NotificationItem {
	notificationId: number;	// int64
	type: string;
	title: string;
	body?: string;
	isRead: boolean;
	createdAt: string;
	targetType?: string;
	targetId?: number;		// int64
	targetKey?: string;
}


// 알림 목록 조회 응답
export interface NotificationListResponse {
	items: NotificationItem[];
	unreadCount: number;	// int32
	page: number;			// int32
	size: number;			// int32
	totalElements: number;	// int64
	totalPages: number;		// int32
}

// 알림 상세 조회
// 알림 상세 조회 응답
export interface NotificationDetailResponse {
	notificationId: number;	// int64
	type: string;
	title: string;
	body?: string;
	isRead: boolean;
	createdAt: string;
	readAt?: string;
	targetType?: string;
	targetId?: number;		// int64
	payload?: object;	// 타입별 추가 데이터
}


// 알림 모두 읽음 처리
export interface NotificationReadAllRequest {
	upToOccurredAt?: string;	// date-time
}


// 알림 모두읽음 처리 응답
export interface NotificationReadAllResponse {
	updatedCount: number;	// int32
	appliedUpToOccurredAt: string;
	serverTime: string;
}