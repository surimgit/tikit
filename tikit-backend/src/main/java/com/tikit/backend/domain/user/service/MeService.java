package com.tikit.backend.domain.user.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.security.RefreshTokenStore;
import com.tikit.backend.domain.notification.entity.NotificationType;
import com.tikit.backend.domain.notification.service.NotificationService;
import com.tikit.backend.domain.user.dto.*;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/**
 * 내 정보 조회/수정/FCM 처리 서비스.
 */
@Service
@RequiredArgsConstructor
public class MeService {

    private final UserRepository userRepository;
    private final RefreshTokenStore refreshTokenRepository;
    private final NotificationService notificationService;

    /**
     * userId(PK)로 사용자 정보를 조회하여 내 정보 응답 DTO로 변환한다.
     *
     * @param userId 사용자 PK
     * @return 내 정보 응답 DTO
     * @throws ApiException 사용자를 찾지 못한 경우만 NOT_FOUND
     */
    @Transactional(readOnly = true)
    public UserMeResponse getMe(long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        return new UserMeResponse(
                user.getUserId(),
                user.getLoginId(),
                user.getEmail(),
                user.getName(),
                user.getPhoneNumber(),
                user.getProvider(),
                user.getMainCardId(),
                user.getDeviceUuid(),
                user.isAdmin(),
                user.getProfileImageUrl(),
                Instant.now().toString()
        );
    }

    /**
     * 내 정보 부분 수정(PATCH).
     *
     * <p>요청에 포함된 필드만 반영한다. null 필드는 무시한다.</p>
     *
     * @param userId 사용자 PK
     * @param req 수정 요청(부분 필드)
     * @return 수정 반영된 내 정보 응답 DTO
     * @throws ApiException 사용자를 찾지 못한 경우 또는 요청 값 검증 실패
     */
    @Transactional
    public UserMePatchResponse patchMe(long userId, UserMePatchRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        if (req.name() != null) {
            String name = req.name().trim();
            if (name.isEmpty()) throw new ApiException(ErrorCode.ERR_VALIDATION, "name", "empty");
            user.changeName(name);
        }

        if (req.phoneNumber() != null) {
            String phone = req.phoneNumber().trim();
            if (!phone.matches("^01[0-9]\\d{7,8}$")) {
                throw new ApiException(ErrorCode.ERR_VALIDATION, "phoneNumber", "invalid");
            }
            if (!phone.equals(user.getPhoneNumber()) && userRepository.existsByPhoneNumber(phone)) {
                throw new ApiException(ErrorCode.ERR_CONFLICT, "phoneNumber", "duplicate");
            }
            user.changePhoneNumber(phone);
        }

        if (req.deviceUuid() != null) {
            String deviceUuid = req.deviceUuid().trim();
            if (deviceUuid.isEmpty()) throw new ApiException(ErrorCode.ERR_VALIDATION, "deviceUuid", "empty");
            user.changeDeviceUuid(deviceUuid);
        }

        if (req.profileImageUrl() != null) {
            String profileImageUrl = req.profileImageUrl().trim();
            user.changeProfileImageUrl(profileImageUrl);
        }

        return new UserMePatchResponse(
                user.getUserId(),
                user.getName(),
                user.getPhoneNumber(),
                user.getProfileImageUrl(),
                Instant.now().toString()
        );

    }

    /**
     * USER-03 FCM 토큰 등록/갱신.
     */
    @Transactional
    public void updateFcmToken(long userId, FcmTokenRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        if (req.fcmToken() == null || req.fcmToken().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "fcmToken", "required");
        }

        user.changeFcmToken(req.fcmToken());
    }


    /**
     * 회원 탈퇴
     *
     * <p>
     * users를 삭제하며, FK CASCADE로 cards/relations/notifications/wallet_sync_state 삭제된다.
     * refresh token은 Redis 저장소에서 선삭제 처리한다.
     * </p>
     *
     * @param userId 탈퇴할 사용자 ID
     * @return 탈퇴 처리 결과
     * @throws ApiException 사용자를 찾지 못한 경우 NOT_FOUND
     * */
    @Transactional
    public UserWithdrawResponse withdraw(long userId){
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"userId","not_found(withDraw)"));

        refreshTokenRepository.deleteByUserId(userId);

        notificationService.notifyUser(
                userId,
                NotificationType.USER_WITHDRAWN,
                "회원 탈퇴",
                "회원 탈퇴가 완료되었습니다.",
                null
        );

        //하드 삭제
        userRepository.delete(user);

        return new UserWithdrawResponse(userId,Instant.now().toString());
    }
}
