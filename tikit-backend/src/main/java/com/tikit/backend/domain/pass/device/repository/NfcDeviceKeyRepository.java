package com.tikit.backend.domain.pass.device.repository;

import com.tikit.backend.domain.pass.device.entity.NfcDeviceKey;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface NfcDeviceKeyRepository extends JpaRepository<NfcDeviceKey, Long> {
    Optional<NfcDeviceKey> findByDeviceUidAndActiveTrue(String deviceUid);
}