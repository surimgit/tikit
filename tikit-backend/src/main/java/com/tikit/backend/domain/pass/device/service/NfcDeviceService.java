package com.tikit.backend.domain.pass.device.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.pass.device.dto.*;
import com.tikit.backend.domain.pass.device.entity.NfcDevice;
import com.tikit.backend.domain.pass.device.entity.NfcDeviceKey;
import com.tikit.backend.domain.pass.device.entity.NfcDeviceProvision;
import com.tikit.backend.domain.pass.device.entity.NfcDeviceStatus;
import com.tikit.backend.domain.pass.device.repository.NfcDeviceKeyRepository;
import com.tikit.backend.domain.pass.device.repository.NfcDeviceProvisionRepository;
import com.tikit.backend.domain.pass.device.repository.NfcDeviceRepository;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroup;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroupMap;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupMapRepository;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupRepository;
import com.tikit.backend.domain.pass.pass.dto.PassTokenPayload;
import com.tikit.backend.domain.pass.pass.entity.AccessPass;
import com.tikit.backend.domain.pass.pass.entity.AccessPassStatus;
import com.tikit.backend.domain.pass.pass.repository.AccessPassRepository;
import com.tikit.backend.domain.pass.pass.service.PassRedisService;
import com.tikit.backend.domain.user.repository.UserRepository;
import com.tikit.backend.domain.user.entity.User;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.UUID;

/**
 * NFC 장비 등록/토큰 재발급 서비스
 * */
@Service
@RequiredArgsConstructor
public class NfcDeviceService {

    private final NfcDeviceRepository nfcDeviceRepository;
    private final UserRepository userRepository;
    private final NfcDeviceGroupRepository nfcDeviceGroupRepository;
    private final NfcDeviceGroupMapRepository nfcDeviceGroupMapRepository;
    private final AccessPassRepository accessPassRepository;
    private final PassRedisService passRedisService;
    private final CardRepository cardRepository;
    private final NfcDeviceKeyRepository nfcDeviceKeyRepository;
    private final NfcDeviceProvisionRepository nfcDeviceProvisionRepository;

    //기기등록 대기 유효 시간(기준 분,이거지나면 못함)
    private static final int token_time = 1440;

    /**
     * 기기 프로비저닝
     *
     * <p>기기가 deviceUid + signature를 전달하면 서버가 서명 검증 후 authToken을 발급한다.</p>
     */
    @Transactional
    public NfcDeviceProvisionResponse provision(NfcDeviceProvisionRequest req) {
        if (req == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "request", "empty");
        }
        if (req.deviceUid() == null || req.deviceUid().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "deviceUid", "empty");
        }
        if (req.signature() == null || req.signature().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "signature", "empty");
        }

        NfcDeviceKey key = nfcDeviceKeyRepository.findByDeviceUidAndActiveTrue(req.deviceUid())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "deviceUid", "key_not_found"));

        if (!verifySignature(req.deviceUid(), req.signature(), key.getPublicKeyPem())) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "signature", "invalid");
        }

        if (nfcDeviceProvisionRepository.existsByDeviceUid(req.deviceUid())) {
            throw new ApiException(ErrorCode.ERR_CONFLICT, "deviceUid", "already_provisioned");
        }

        String rawToken = generateRawToken();
        String hashed = sha256Hex(rawToken);

        LocalDateTime now = LocalDateTime.now();
        NfcDeviceProvision provision = NfcDeviceProvision.builder()
                .deviceUid(req.deviceUid())
                .authTokenHash(hashed)
                .issuedAt(now)
                .expiresAt(now.plusMinutes(token_time))
                .build();
        nfcDeviceProvisionRepository.save(provision);

        return new NfcDeviceProvisionResponse(req.deviceUid(), rawToken, now);
    }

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
        if (req == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"request","empty");
        }

        User owner = userRepository.findById(ownerUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"ownerUserId","not_found"));

        if (nfcDeviceRepository.findByDeviceUid(req.deviceUid()).isPresent()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"deviceUid","duplicate");
        }

        NfcDeviceProvision provision = nfcDeviceProvisionRepository.findByDeviceUid(req.deviceUid())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "deviceUid", "not_provisioned"));

        if (provision.getExpiresAt() != null && LocalDateTime.now().isAfter(provision.getExpiresAt())) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "deviceUid", "provision_expired");
        }

        Card ownerCard = cardRepository.findByCardIdAndOwner_UserId(req.ownerCardId(), ownerUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_FORBIDDEN, "ownerCardId", "not_owner"));

        NfcDeviceStatus status = (req.status() == null) ? NfcDeviceStatus.ACTIVE : req.status();

        NfcDevice device = NfcDevice.builder()
                .name(req.name())
                .deviceUid(req.deviceUid())
                .locationName(req.locationName())
                .locationAddr(req.locationAddr())
                .securityContact(req.securityContact())
                .status(status)
                .note(req.note())
                .authToken(provision.getAuthTokenHash())
                .ownerUser(owner)
                .createdAt(LocalDateTime.now())
                .build();

        NfcDevice saved = nfcDeviceRepository.save(device);

        String groupName = "DEVICE-" + saved.getDeviceUid();
        if (nfcDeviceGroupRepository.findByOwnerUser_UserIdAndName(ownerUserId, groupName).isPresent()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "group", "duplicate");
        }

        NfcDeviceGroup group = NfcDeviceGroup.builder()
                .ownerUser(owner)
                .name(groupName)
                .createdAt(LocalDateTime.now())
                .build();
        NfcDeviceGroup savedGroup = nfcDeviceGroupRepository.save(group);

        NfcDeviceGroupMap map = NfcDeviceGroupMap.of(savedGroup, saved);
        nfcDeviceGroupMapRepository.save(map);

        LocalDateTime startAt = LocalDateTime.now();
        LocalDateTime endAt = startAt.plusYears(1);

        AccessPass pass = AccessPass.builder()
                .card(ownerCard)
                .nfcUuid(UUID.randomUUID().toString())
                .isMaster(true)
                .startAt(startAt)
                .endAt(endAt)
                .status(AccessPassStatus.ACTIVE)
                .group(savedGroup)
                .issuerUser(owner)
                .build();

        AccessPass savedPass = accessPassRepository.save(pass);

        PassTokenPayload payload = new PassTokenPayload(
                ownerCard.getCardId(),
                savedGroup.getGroupId(),
                owner.getUserId(),
                savedGroup.getOwnerUser().getUserId(),
                startAt,
                endAt,
                true
        );
        passRedisService.storeToken(savedPass.getNfcUuid(), payload);

        nfcDeviceProvisionRepository.deleteByDeviceUid(req.deviceUid());

        return new NfcDeviceRegisterResponse(
                saved.getDeviceId(),
                saved.getName(),
                saved.getDeviceUid(),
                saved.getStatus() == null ? null : saved.getStatus().name(),
                ownerUserId,
                saved.getLocationName(),
                saved.getLocationAddr(),
                saved.getSecurityContact(),
                saved.getNote(),
                saved.getCreatedAt(),
                savedPass.getNfcUuid(),
                savedPass.getPassId()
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
        if (ownerUserId == null){
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED,"ownerUserId","empty");
        }

        NfcDevice device = nfcDeviceRepository.findById(deviceId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"deviceId","not_found"));

        if (device.getOwnerUser() == null || !device.getOwnerUser().getUserId().equals(ownerUserId)){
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

    /**
     * 시그니처 키 판별
     * */
    private boolean verifySignature(String message, String signatureBase64, String publicKeyPem) {
        try {
            byte[] signature = Base64.getDecoder().decode(signatureBase64);
            PublicKey publicKey = loadPublicKeyFromPem(publicKeyPem);

            Signature sig = Signature.getInstance("SHA256withECDSA");
            sig.initVerify(publicKey);
            sig.update(message.getBytes(StandardCharsets.UTF_8));
            return sig.verify(signature);
        } catch (Exception e) {
            return false;
        }
    }
    /**
     * 시그니처 펨키 불러오기
     * */
    private PublicKey loadPublicKeyFromPem(String pem) throws Exception {
        String cleaned = pem
                .replace("-----BEGIN PUBLIC KEY-----", "")
                .replace("-----END PUBLIC KEY-----", "")
                .replaceAll("\\s", "");
        byte[] decoded = Base64.getDecoder().decode(cleaned);

        KeyFactory kf = KeyFactory.getInstance("EC");
        return kf.generatePublic(new X509EncodedKeySpec(decoded));
    }
}
