package com.tikit.backend.domain.notification.repository;

import com.tikit.backend.domain.notification.entity.NotificationEntity;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * 알림 레포지토리
 * */
public interface NotificationRepository extends JpaRepository<NotificationEntity,Long> {
}
