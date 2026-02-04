package com.tikit.backend.domain.pass.device.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.pass.device.dto.NfcDeviceKeyRegisterRequest;
import com.tikit.backend.domain.pass.device.dto.NfcDeviceKeyRegisterResponse;
import com.tikit.backend.domain.pass.device.entity.NfcDeviceKey;
import com.tikit.backend.domain.pass.device.repository.NfcDeviceKeyRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class NfcDeviceKeyService {

    private final NfcDeviceKeyRepository nfcDeviceKeyRepository;

    /**
     * 기기 공개키 등록.
     *
     * <p>deviceUid 기준으로 중복 등록을 허용하지 않는다.</p>
     */
    @Transactional
    public NfcDeviceKeyRegisterResponse register(NfcDeviceKeyRegisterRequest req) {
        if (req == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "request", "empty");
        }
        if (req.deviceUid() == null || req.deviceUid().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "deviceUid", "empty");
        }
        if (req.publicKeyPem() == null || req.publicKeyPem().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "publicKeyPem", "empty");
        }

        if (nfcDeviceKeyRepository.findByDeviceUidAndActiveTrue(req.deviceUid()).isPresent()) {
            throw new ApiException(ErrorCode.ERR_CONFLICT, "deviceUid", "duplicate");
        }

        NfcDeviceKey key = NfcDeviceKey.builder()
                .deviceUid(req.deviceUid())
                .publicKeyPem(req.publicKeyPem())
                .active(true)
                .createdAt(LocalDateTime.now())
                .build();

        NfcDeviceKey saved = nfcDeviceKeyRepository.save(key);

        return new NfcDeviceKeyRegisterResponse(
                saved.getDeviceUid(),
                saved.getActive(),
                saved.getCreatedAt()
        );
    }
}