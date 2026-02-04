package com.tikit.backend.domain.pass.device.repository;

import com.tikit.backend.domain.pass.device.entity.NfcDeviceProvision;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface NfcDeviceProvisionRepository extends JpaRepository<NfcDeviceProvision, Long> {
    Optional<NfcDeviceProvision> findByDeviceUid(String deviceUid);

    boolean existsByDeviceUid(String deviceUid);

    void deleteByDeviceUid(String deviceUid);
}