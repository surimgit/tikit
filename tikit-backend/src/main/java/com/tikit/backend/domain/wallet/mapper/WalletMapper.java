package com.tikit.backend.domain.wallet.mapper;

import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.wallet.dto.WalletCardDetailResponse;
import com.tikit.backend.domain.wallet.dto.WalletCardSummary;
import com.tikit.backend.domain.wallet.dto.WalletMetLocationResponse;
import com.tikit.backend.domain.wallet.dto.WalletSyncResponse;
import com.tikit.backend.domain.wallet.entity.Relation;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * 명함첩(Relation) DTO 변환 유틸.
 */
public class WalletMapper {
    private static final DateTimeFormatter UTC = DateTimeFormatter.ISO_INSTANT;

    private WalletMapper() {}

    /**
     * 관계 정보를 명함첩 요약 응답으로 변환한다.
     */
    public static WalletCardSummary toSummary(Relation relation) {
        Card card = relation.getTargetCard();
        return new WalletCardSummary(
                card.getCardId(),
                card.getCardType() == null ? null : card.getCardType().name(),
                card.getNickname(),
                card.getCardEmail(),
                card.getPersonPhone(),
                card.getCompanyPhone(),
                card.getFaxNum(),
                card.getPosition(),
                card.getOrganization(),
                card.getAddress(),
                card.getProfileImageUrl(),
                relation.getStatus() == null ? null : relation.getStatus().name(),
                relation.getMemo(),
                relation.getTags(),
                relation.getFolderId(),
                relation.getMeetAt() == null ? null : relation.getMeetAt().toString(),
                relation.getMeetPlaceName(),
                relation.getMeetPlaceAddr(),
                relation.getMeetKakaoPlaceId(),
                relation.getMeetLat(),
                relation.getMeetLng()
        );
    }

    /**
     * 관계 정보를 명함첩 상세 응답으로 변환한다.
     */
    public static WalletCardDetailResponse toDetail(Relation relation) {
        Card card = relation.getTargetCard();
        return new WalletCardDetailResponse(
                card.getCardId(),
                card.getCardType() == null ? null : card.getCardType().name(),
                card.getNickname(),
                card.getCardEmail(),
                card.getPersonPhone(),
                card.getCompanyPhone(),
                card.getFaxNum(),
                card.getPosition(),
                card.getOrganization(),
                card.getAddress(),
                card.getWebUrl(),
                card.getIntroduction(),
                card.getProfileImageUrl(),
                relation.getStatus() == null ? null : relation.getStatus().name(),
                relation.getMemo(),
                relation.getTags(),
                relation.getFolderId(),
                relation.getMeetAt() == null ? null : relation.getMeetAt().toString(),
                relation.getMeetPlaceName(),
                relation.getMeetPlaceAddr(),
                relation.getMeetKakaoPlaceId(),
                relation.getMeetLat(),
                relation.getMeetLng(),
                nowUtc()
        );
    }

    /**
     * 만난 장소 조회 응답으로 변환한다.
     */
    public static WalletMetLocationResponse toMetLocation(Relation relation) {
        return new WalletMetLocationResponse(
                relation.getTargetCard().getCardId(),
                relation.getMeetAt() == null ? null : relation.getMeetAt().toString(),
                relation.getMeetPlaceName(),
                relation.getMeetPlaceAddr(),
                relation.getMeetKakaoPlaceId(),
                relation.getMeetLat(),
                relation.getMeetLng(),
                nowUtc()
        );
    }

    /**
     * 동기화 응답으로 변환한다.
     */
    public static WalletSyncResponse toSyncResponse(
            Long lastUpdateId,
            List<Long> pendingCardIds,
            List<WalletCardSummary> cards
    ) {
        return new WalletSyncResponse(
                lastUpdateId,
                pendingCardIds,
                cards,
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
