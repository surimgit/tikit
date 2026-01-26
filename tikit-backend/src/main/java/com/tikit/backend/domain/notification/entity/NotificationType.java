package com.tikit.backend.domain.notification.entity;

/**
 * 알림 타입 정의
 * */
public enum NotificationType {
    CARD_UPDATED,
    CARD_SHARE_REQUEST,
    CARD_SHARE_ACCEPTED,
    CARD_SHARE_REJECTED,
    PASS_ISSUED,
    PASS_REVOKED,
    SECURITY_ALERT,
    GUESTBOOK_CREATED
}
