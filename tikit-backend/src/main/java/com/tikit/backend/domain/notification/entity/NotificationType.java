package com.tikit.backend.domain.notification.entity;

/**
 * 알림 타입 정의
 * */
public enum NotificationType {
    CARD_UPDATED,
    CARD_EXCHANGED,
    CARD_DELETED,
    USER_WITHDRAWN,
    CARD_SHARE_REQUEST,
    CARD_SHARE_ACCEPTED,
    CARD_SHARE_REJECTED,
    EXCHANGE_SESSION_CODE,
    PASS_ISSUED,
    PASS_REVOKED,
    SECURITY_ALERT,
    GUESTBOOK_CREATED
}
