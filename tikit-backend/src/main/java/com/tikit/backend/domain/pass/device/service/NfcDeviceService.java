package com.tikit.backend.domain.pass.device.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.pass.device.dto.NfcDeviceRegisterRequest;
import com.tikit.backend.domain.pass.device.dto.NfcDeviceRegisterResponse;
import com.tikit.backend.domain.pass.device.dto.NfcDeviceTokenReissueResponse;
import com.tikit.backend.domain.pass.device.entity.NfcDevice;
import com.tikit.backend.domain.pass.device.entity.NfcDeviceStatus;
import com.tikit.backend.domain.pass.device.repository.NfcDeviceRepository;
import com.tikit.backend.domain.user.repository.UserRepository;
import com.tikit.backend.domain.user.entity.User;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * NFC 장비 등록/토큰 재발급 서비스
 * */
@Service
@RequiredArgsConstructor
public class NfcDeviceService {

    private final NfcDeviceRepository nfcDeviceRepository;
    private final UserRepository userRepository;

    /**
     * 장비 등록
     *
     * <p>요청 사용자 = 기기 소유자로 고정된다.</p>
     * @param ownerUserId 소유자(등록자) ID
     * @param req 등록 요청
     * @return 등록 결과 + 장비 인증 토큰(원문)
     * */
    @Transactional
    public NfcDeviceRegisterResponse register(Long ownerUserId, NfcDeviceRegisterRequest req) {
        if (ownerUserId == null){
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED,"ownerUserId","empty");
        }
        if(req == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"request","empty");
        }

        User owner = userRepository.findById(ownerUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"ownerUserId","not_found"));

        if(nfcDeviceRepository.findByDeviceUid(req.deviceUid()).isPresent()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"deviceUid","duplicate");
        }

        String rawToken = generateRawToken();
        String hashed = sha256Hex(rawToken);

        NfcDeviceStatus status = (req.status() == null) ? NfcDeviceStatus.ACTIVE : req.status();


        NfcDevice device = NfcDevice.builder()
                .name(req.name())
                .deviceUid(req.deviceUid())
                .locationName(req.locationName())
                .locationAddr(req.locationAddr())
                .securityContact(req.securityContact())
                .status(status)
                .note(req.note())
                .authToken(hashed)
                .ownerUser(owner)
                .createdAt(LocalDateTime.now())
                .build();

        NfcDevice saved = nfcDeviceRepository.save(device);

        return new NfcDeviceRegisterResponse(
                saved.getDeviceId(),
                saved.getName(),
                saved.getDeviceUid(),
                saved.getStatus() == null ? null : saved.getStatus().name(),
                rawToken,
                ownerUserId,
                saved.getLocationName(),
                saved.getLocationAddr(),
                saved.getSecurityContact(),
                saved.getNote(),
                saved.getCreatedAt()
        );
    }

    /**
     * 장비 인증 토큰 재발급
     *
     * <p>기기 소유자만 재발급 가능</p>
     *
     * @param ownerUserId 소유자 ID
     * @param deviceId 대상 장비 ID
     * @return 재발급 결과 + 새 토큰(원문)
     * */
    @Transactional
    public NfcDeviceTokenReissueResponse reissueToken(Long ownerUserId, Long deviceId) {
        if(ownerUserId == null){
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED,"ownerUserId","empty");
        }

        NfcDevice device = nfcDeviceRepository.findById(deviceId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"deviceId","not_found"));

        if(device.getOwnerUser() == null || !device.getOwnerUser().getUserId().equals(ownerUserId)){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"deviceId","not_owner");
        }

        String rawToken = generateRawToken();
        String hashed = sha256Hex(rawToken);
        device.changeAuthToken(hashed);

        return new NfcDeviceTokenReissueResponse(
                device.getDeviceId(),
                rawToken,
                LocalDateTime.now()
        );
    }


    /* 내부 사용 메서드 */

    /**
     * 장비 인증 토큰 원문 생성.
     */
    private String generateRawToken() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    /**
     * SHA-256 해시 문자열 생성.
     */
    private String sha256Hex(String raw) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(bytes.length * 2);
            for (byte b : bytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "hash", "sha256_fail", e);
        }
    }
}
