package com.tikit.backend.domain.notification.service;

import com.google.firebase.messaging.FirebaseMessagingException;
import com.google.firebase.messaging.MessagingErrorCode;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.fcm.FcmService;
import com.tikit.backend.domain.notification.dto.NotificationPayload;
import com.tikit.backend.domain.notification.entity.NotificationEntity;
import com.tikit.backend.domain.notification.entity.NotificationType;
import com.tikit.backend.domain.notification.repository.NotificationRepository;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * 알림 저장 및 전송 서비스
 * <p>
 * 처리순서 : db저장 -> WS 전송 -> FCM전송
 * </p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final FcmService fcmService;

    /**
     * 알림 저장 및 전송
     * 
     * @param userId     대상 사용자ID
     * @param type       알림 타입
     * @param title      알림 제목
     * @param message    알림 메세지
     * @param relatedUrl 관련 URL/ID
     */
    @Transactional
    public void notifyUser(long userId, NotificationType type, String title, String message, String relatedUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "userId", "not_found"));

        NotificationEntity saved = notificationRepository.save(
                NotificationEntity.builder()
                        .user(user)
                        .notiType(type)
                        .title(title)
                        .message(message)
                        .relatedUrl(relatedUrl)
                        .read(false)
                        .createdAt(LocalDateTime.now())
                        .build());
        log.info("NOTI_DB_OK userId={}, type={}, notificationId={}, relatedUrl={}",
                userId, type, saved.getNotificationId(), relatedUrl);

        NotificationPayload payload = new NotificationPayload(
                saved.getNotificationId(),
                saved.getNotiType().name(),
                saved.getTitle(),
                saved.getMessage(),
                saved.getRelatedUrl(),
                saved.getCreatedAt().toString());

        // WS 전송 (구독 경로 : /user/queue/notificaions)
        messagingTemplate.convertAndSendToUser(
                String.valueOf(userId),
                "/queue/notifications",
                payload);
        log.info("NOTI_WS_SEND userId={}, notificationId={}", userId, saved.getNotificationId());

        // FCM 전송
        if (user.getFcmToken() != null && !user.getFcmToken().isBlank()) {
            Map<String, String> data = new HashMap<>();
            data.put("type", saved.getNotiType().name());
            data.put("notificationId", String.valueOf(saved.getNotificationId()));
            if (saved.getRelatedUrl() != null) {
                data.put("relatedUrl", saved.getRelatedUrl());
            }
            try {
                String messageId = fcmService.sendToToken(user.getFcmToken(), title, message, data);
                log.info("NOTI_FCM_OK userId={}, notificationId={}, messageId={}",
                        userId, saved.getNotificationId(), messageId);
            } catch (ApiException e) {
                log.warn("NOTI_FCM_FAIL userId={}, notificationId={}, cause={}",
                        userId, saved.getNotificationId(), e.getMessage());
                if (e.getCause() instanceof FirebaseMessagingException fme) {
                    if (fme.getMessagingErrorCode() == MessagingErrorCode.UNREGISTERED) {
                        user.changeFcmToken(null);
                    }
                }
                // FCM 전송 실패는 비즈니스 로직(교환) 실패로 이어지지 않게 함 (로그만 남김)
                // throw e;
            }
        } else {
            log.info("NOTI_FCM_SKIP userId={}, notificationId={}, reason=no_token",
                    userId, saved.getNotificationId());
        }
    }
}
