package com.tikit.backend.domain.notification.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.notification.dto.NotificationDetailResponse;
import com.tikit.backend.domain.notification.dto.NotificationItem;
import com.tikit.backend.domain.notification.dto.NotificationListResponse;
import com.tikit.backend.domain.notification.entity.NotificationEntity;
import com.tikit.backend.domain.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZoneOffset;
import java.util.List;

/**
 * 알림 조회용 서비스
 *
 * <p>알림 조회 전용 로직을 분리하여 유지보수성 상승</p>
 * */
@Service
@RequiredArgsConstructor
public class NotificationQueryService {

    private final NotificationRepository notificationRepository;

    private static final int DEFAULT_PAGE = 0;
    private static final int DEFAULT_SIZE = 20;
    private static final int MAX_SIZE = 50;

    /**
     * 알림 목록 조회
     * @param userId     로그인 사용자 ID
     * @param onlyUnread true면 미읽음만 조회
     * @param page       페이지(0부터)
     * @param size       페이지 크기(최대 50)
     * @return 알림 목록 응답
     * */
    @Transactional
    public NotificationListResponse list(
            long userId, Boolean onlyUnread, Integer page, Integer size
    ){
        int safePage = page == null ? DEFAULT_PAGE : Math.max(page,0);
        int safeSize = size == null ? DEFAULT_SIZE : Math.min(Math.max(size,1), MAX_SIZE);

        PageRequest pageable = PageRequest.of(
                safePage,
                safeSize,
                Sort.by(Sort.Direction.DESC, "createdAt","notificationId")
        );

        Page<NotificationEntity> result = Boolean.TRUE.equals(onlyUnread)
                ?notificationRepository.findByUser_UserIdAndReadFalse(userId, pageable)
                :notificationRepository.findByUser_UserId(userId, pageable);

        int unreadCount = notificationRepository.countByUser_UserIdAndReadFalse(userId);

        List<NotificationItem> items = result.getContent().stream()
                .map(this::toItem)
                .toList();
        return new NotificationListResponse(
                items,
                unreadCount,
                safePage,
                safeSize,
                result.getTotalElements(),
                result.getTotalPages()
        );

    }
    /**
     * 알림 상세 조회
     */
    @Transactional(readOnly = true)
    public NotificationDetailResponse detail(long userId, long
            notificationId) {
        NotificationEntity entity = notificationRepository
                .findByNotificationIdAndUser_UserId(notificationId, userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        return toDetail(entity);
    }


    /**
     * 알림 엔티티 -> 알림 아이템 DTO 변환.
     */
    private NotificationItem toItem(NotificationEntity entity) {
        if (entity == null) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "notification", "null_entity");
        }

        String targetType = null;
        Long targetId = null;
        String targetKey = null;

        String relatedUrl = entity.getRelatedUrl();
        if (relatedUrl != null && !relatedUrl.isBlank()) {
            int idx = relatedUrl.indexOf(':');
            if (idx > 0 && idx < relatedUrl.length() - 1) {
                targetType = relatedUrl.substring(0, idx).trim();
                String idPart = relatedUrl.substring(idx + 1).trim();

                // 숫자 ID만 허용
                if (!idPart.isBlank()) {
                    try {
                        targetId = Long.parseLong(idPart);
                    } catch (NumberFormatException e) {
                        targetType = null; // 숫자 아니면 targetType 무효 처리 유지
                    }
                }
            }
        }

        String createdAt = entity.getCreatedAt() == null
                ? null
                : entity.getCreatedAt().toInstant(ZoneOffset.UTC).toString();

        return new NotificationItem(
                entity.getNotificationId(),
                entity.getNotiType().name(),
                entity.getTitle(),
                entity.getMessage(),
                entity.isRead(),
                createdAt,
                targetType,
                targetId,
                targetKey
        );
    }

    /**
     * 알림 엔티티 -> 상세 응답 DTO 변환
     * */
    private NotificationDetailResponse toDetail(NotificationEntity entity){
        if(entity == null){
            throw new ApiException(ErrorCode.ERR_INTERNAL,"notification","null_entity");
        }
        String targetType = null;
        Long targetId = null;

        String relatedUrl = entity.getRelatedUrl();

        if(relatedUrl != null && !relatedUrl.isBlank()){
            int idx = relatedUrl.indexOf(':');
            if(idx > 0 && idx < relatedUrl.length() - 1){
                targetType = relatedUrl.substring(0,idx).trim();
                String idPart = relatedUrl.substring(idx+1).trim();
                if (!idPart.isBlank()) {
                    try {
                        targetId = Long.parseLong(idPart);
                    } catch (NumberFormatException e) {
                        // 숫자 아니면 targetType 무효 처리 유지
                        targetType = null;
                    }
                }
            }
        }

        String createdAt = entity.getCreatedAt() == null
                ? null
                : entity.getCreatedAt().toInstant(ZoneOffset.UTC).toString();
        return new NotificationDetailResponse(
                entity.getNotificationId(),
                entity.getNotiType().name(),
                entity.getTitle(),
                entity.getMessage(),
                entity.isRead(),
                createdAt,
                null,
                targetType,
                targetId,
                null
        );
    }
}
