package com.tikit.backend.domain.notification.repository;

import com.tikit.backend.domain.notification.entity.NotificationEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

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
}
