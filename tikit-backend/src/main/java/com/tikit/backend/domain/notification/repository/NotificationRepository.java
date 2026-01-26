package com.tikit.backend.domain.notification.repository;

import com.tikit.backend.domain.notification.entity.NotificationEntity;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;

/**
 * 알림 레포지토리
 * */
public interface NotificationRepository extends JpaRepository<NotificationEntity,Long> {

    /**
     * 사용자 알림 목록 조회(전체)
     * */
    Page<NotificationEntity> findByUser_UserId(Long userId, Pageable pageable);

    /**
     * 사용자 알림 목록 조회(미조회만)
     * */
    Page<NotificationEntity> findByUser_UserIdAndReadFalse(Long userId, Pageable pageable);

    /**
     * 사용자 미읽음 개수 조회
     * */
    int countByUser_UserIdAndReadFalse(Long userId);

    /**
     * 사용자 알림을 일괄 읽음 처리한다.
     * upTo가 null이면 전체 대상, 아니면 해당 시각(포함)까지 처리.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
          update NotificationEntity n
          set n.read = true
          where n.user.userId = :userId
            and n.read = false
            and (:upTo is null or n.createdAt <= :upTo)
          """)
    int markAllRead(
            @Param("userId") Long userId,
            @Param("upTo") LocalDateTime upTo
    );

    /**
     * 사용자 알림을 일괄 삭제한다.
     * upTo가 null이면 전체 삭제, 아니면 해당 시각(포함)까지 삭제.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
          delete from NotificationEntity n
          where n.user.userId = :userId
            and (:upTo is null or n.createdAt <= :upTo)
          """)
    int deleteAllByUser(
            @Param("userId") Long userId,
            @Param("upTo") LocalDateTime upTo
    );

    /**
     * 사용자별 알림 상세 조회.
     */
    java.util.Optional<NotificationEntity> findByNotificationIdAndUser_UserId(
            Long notificationId,
            Long userId
    );
}
