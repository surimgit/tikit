package com.tikit.backend.domain.user.mapper;

import com.tikit.backend.domain.user.dto.UserMePatchResponse;
import com.tikit.backend.domain.user.dto.UserMeResponse;
import com.tikit.backend.domain.user.entity.User;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;


/**
 * 사용자(User) DTO 변환 유틸.
 */
public class UserMapper {
    private static final DateTimeFormatter UTC = DateTimeFormatter.ISO_INSTANT;

    private UserMapper() {}

    /**
     * 내 정보 조회 응답으로 변환한다.
     */
    public static UserMeResponse toMeResponse(User user) {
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
                nowUtc()
        );
    }

    /**
     * 내 정보 수정 응답으로 변환한다.
     */
    public static UserMePatchResponse toPatchResponse(User user) {
        return new UserMePatchResponse(
                user.getUserId(),
                user.getName(),
                user.getPhoneNumber(),
                user.getProfileImageUrl(),
                nowUtc()
        );
    }

    /**
     * 현재 시각을 UTC ISO-8601 문자열로 반환한다.
     */
    private static String nowUtc() {
        return UTC.format(Instant.now().atZone(ZoneOffset.UTC));
    }

}
