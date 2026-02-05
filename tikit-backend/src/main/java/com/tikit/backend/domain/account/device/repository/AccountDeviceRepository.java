package com.tikit.backend.domain.account.device.repository;

import com.tikit.backend.domain.account.device.entity.AccountDevice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountDeviceRepository extends JpaRepository<AccountDevice, Long> {
    Optional<AccountDevice> findByOwnerUser_UserIdAndDeviceUid(Long userId, String deviceUid);
    List<AccountDevice> findByOwnerUser_UserId(Long userId);
}