package com.tikit.backend.domain.pass.group.repository;

import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


/**
 * NFC 권한 그룹 Repository.
 */
public interface NfcDeviceGroupRepository extends JpaRepository<NfcDeviceGroup, Long> {

    /**
     * 소유자 + 그룹명으로 그룹 조회.
     */
    Optional<NfcDeviceGroup> findByOwnerUser_UserIdAndName(Long ownerUserId, String name);

    /**
     * 소유자 기준 그룹 존재 여부.
     */
    boolean existsByOwnerUser_UserIdAndGroupId(Long ownerUserId, Long groupId);
}