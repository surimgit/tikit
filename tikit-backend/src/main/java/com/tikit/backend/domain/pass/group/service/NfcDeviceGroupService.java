package com.tikit.backend.domain.pass.group.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceGroupCreateRequest;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceGroupCreateResponse;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroup;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupRepository;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * NFC 권한 그룹 관리 서비스
 * */
@Service
@RequiredArgsConstructor
public class NfcDeviceGroupService {

    private final NfcDeviceGroupRepository nfcDeviceGroupRepository;
    private final UserRepository userRepository;

    /**
     * 권한 그룹 생성
     *
     * <p>요청 사용자 = 그룹 소유자로 고정된다.</p>
     * */
    @Transactional
    public NfcDeviceGroupCreateResponse create(Long ownerUserId, NfcDeviceGroupCreateRequest req) {
        if (ownerUserId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "ownerUserId", "empty");
        }
        if (req == null || req.name() == null || req.name().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "name", "empty");
        }

        User owner = userRepository.findById(ownerUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "ownerUserId", "not_found"));

        if (nfcDeviceGroupRepository.findByOwnerUser_UserIdAndName(ownerUserId, req.name()).isPresent()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "name", "duplicate");
        }

        NfcDeviceGroup group = NfcDeviceGroup.builder()
                .ownerUser(owner)
                .name(req.name())
                .createdAt(LocalDateTime.now())
                .build();

        NfcDeviceGroup saved = nfcDeviceGroupRepository.save(group);

        return new NfcDeviceGroupCreateResponse(
                saved.getGroupId(),
                saved.getName(),
                ownerUserId,
                saved.getCreatedAt()
        );
    }
}
