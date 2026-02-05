package com.tikit.backend.domain.pass.device.repository;

import com.tikit.backend.domain.pass.device.entity.NfcDevice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * NFC 장비 Repository
 * */
public interface NfcDeviceRepository extends JpaRepository<NfcDevice, Long> {
    /**
     * device_uid로 장비 조회.
     */
    Optional<NfcDevice> findByDeviceUid(String deviceUid);

    /**
     * auth_token(해시)로 장비 조회.
     */
    Optional<NfcDevice> findByAuthToken(String authToken);

    /**
     * 소유자 기준 장비 존재 여부.
     */
    boolean existsByOwnerUser_UserIdAndDeviceId(Long ownerUserId, Long deviceId);

    /**
     * 소유자 기준 device_uid 존재 여부.
     */
    boolean existsByOwnerUser_UserIdAndDeviceUid(Long ownerUserId, String deviceUid);
}
