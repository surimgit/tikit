package com.tikit.backend.domain.pass.repository;

import com.tikit.backend.domain.pass.entity.SecurityAlert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 보안 알림 Repository.
 */
public interface SecurityAlertRepository extends JpaRepository<SecurityAlert, Long> {

    /**
     * 소유자/출입증 소유자 기준 보안 알림 목록 조회.
     */
    Page<SecurityAlert> findByOwnerUserIdInOrPassOwnerUserId(
            List<Long> ownerUserIds,
            Long passOwnerUserId,
            Pageable pageable
    );
}
