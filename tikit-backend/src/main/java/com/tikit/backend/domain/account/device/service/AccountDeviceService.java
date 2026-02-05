package com.tikit.backend.domain.account.device.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.account.device.dto.*;
import com.tikit.backend.domain.account.device.entity.AccountDevice;
import com.tikit.backend.domain.account.device.repository.AccountDeviceRepository;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountDeviceService {

    private final AccountDeviceRepository accountDeviceRepository;
    private final UserRepository userRepository;

    /**
     * 계정 장비 UID 등록.
     *
     * <p>내 계정에 장비 UID를 사전 등록한다.</p>
     */
    @Transactional
    public AccountDeviceRegisterResponse register(Long userId, AccountDeviceRegisterRequest req) {
        if (userId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "userId", "empty");
        }
        if (req == null || req.deviceUid() == null || req.deviceUid().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "deviceUid", "empty");
        }

        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "userId", "not_found"));

        accountDeviceRepository.findByOwnerUser_UserIdAndDeviceUid(userId, req.deviceUid())
                .ifPresent(d -> { throw new ApiException(ErrorCode.ERR_CONFLICT, "deviceUid", "duplicate"); });

        AccountDevice saved = accountDeviceRepository.save(
                AccountDevice.builder()
                        .ownerUser(owner)
                        .deviceUid(req.deviceUid())
                        .build()
        );

        return new AccountDeviceRegisterResponse(saved.getDeviceUid(), saved.getCreatedAt());
    }

    /**
     * 계정 장비 UID 목록 조회.
     */
    @Transactional(readOnly = true)
    public AccountDeviceListResponse list(Long userId) {
        if (userId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "userId", "empty");
        }

        List<AccountDeviceListItemResponse> items = accountDeviceRepository
                .findByOwnerUser_UserId(userId)
                .stream()
                .map(d -> new AccountDeviceListItemResponse(d.getDeviceUid(), d.getCreatedAt()))
                .toList();

        return new AccountDeviceListResponse(items, items.size());
    }

    /**
     * 계정 장비 UID 삭제(멱등).
     *
     * <p>이미 삭제된 경우에도 성공으로 처리한다.</p>
     */
    @Transactional
    public void deleteIdempotent(Long userId, String deviceUid) {
        if (userId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "userId", "empty");
        }
        if (deviceUid == null || deviceUid.isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "deviceUid", "empty");
        }

        accountDeviceRepository.findByOwnerUser_UserIdAndDeviceUid(userId, deviceUid)
                .ifPresent(accountDeviceRepository::delete);
    }
}