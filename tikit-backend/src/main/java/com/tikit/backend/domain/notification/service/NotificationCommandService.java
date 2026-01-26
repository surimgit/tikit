package com.tikit.backend.domain.notification.service;

import com.tikit.backend.domain.notification.dto.NotificationDeleteAllResponse;
import com.tikit.backend.domain.notification.dto.NotificationReadAllResponse;
import com.tikit.backend.domain.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;

/**
 * 알림 상태 변경/삭제 서비스
 * */
@Service
@RequiredArgsConstructor
public class NotificationCommandService {
    private final NotificationRepository notificationRepository;

    private static final ZoneId KST = ZoneId.of("Asia/Seoul");

    /**
     * 알림 모두 읽음 처리
     *
     * @param userId 로그인 사용자 ID
     * @param upToOccurredAt 기준 시각(포함), null이면 전체
     * */
    @Transactional
    public NotificationReadAllResponse readAll(long userId, OffsetDateTime upToOccurredAt){
        LocalDateTime upTo = (upToOccurredAt == null) ? null : upToOccurredAt.toLocalDateTime();

        int updated = notificationRepository.markAllRead(userId, upTo);

        String applied = (upToOccurredAt == null)
                ? OffsetDateTime.now(KST).toString()
                : upToOccurredAt.toString();
        String serverTime = OffsetDateTime.now(KST).toString();

        return new NotificationReadAllResponse(updated,applied,serverTime);
    }

    /**
     * 알림 전체 삭제.
     *
     * @param userId 로그인 사용자 ID
     * @param upToOccurredAt 기준 시각(포함), null이면 전체 삭제
     */
    @Transactional
    public NotificationDeleteAllResponse deleteAll(long userId, OffsetDateTime upToOccurredAt){
        LocalDateTime upTo = (upToOccurredAt == null)
                ?null
                : upToOccurredAt.toLocalDateTime();
        int deleted = notificationRepository.deleteAllByUser(userId, upTo);
        String applied = (upToOccurredAt == null)
                ?null
                : upToOccurredAt.toString();
        String serverTime = OffsetDateTime.now(KST).toString();

        return new NotificationDeleteAllResponse(deleted,applied,serverTime);
    }
}
