package com.tikit.backend.domain.card.mapper;

import com.tikit.backend.domain.card.dto.MyCardDefaultResponse;
import com.tikit.backend.domain.card.dto.MyCardDetailResponse;
import com.tikit.backend.domain.card.dto.MyCardPatchResponse;
import com.tikit.backend.domain.card.dto.MyCardSummary;
import com.tikit.backend.domain.card.dto.create.MyCardCreateRequest;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.entity.CardType;
import com.tikit.backend.domain.user.entity.User;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

/**
 * 명함(Card) 관련 DTO 변환 유틸.
 *
 * <p>서비스 레이어에서 엔티티/DTO 변환 일관성을 유지하기 위해 사용한다.</p>
 */
public final class CardMapper {
    private static final DateTimeFormatter UTC = DateTimeFormatter.ISO_INSTANT;

    private CardMapper() {}

    /**
     * 명함 생성 요청을 Card 엔티티로 변환한다.
     * */
    public static Card toEntity(User owner, MyCardCreateRequest req){
        return Card.builder()
                .owner(owner)
                .cardType(parseType(req.cardType()))
                .nickname(req.nickname())
                .cardEmail(req.cardEmail())
                .personPhone(req.personPhone())
                .companyPhone(req.companyPhone())
                .faxNum(req.faxNum())
                .position(req.position())
                .organization(req.organization())
                .address(req.address())
                .webUrl(req.webUrl())
                .introduction(req.introduction())
                .profileImageUrl(req.profileImageUrl())
                .designTemplate(req.designTemplate())
                .isPublic(req.isPublic())
                .build();
    }

    /**
     * 내 명함 요약 응답으로 변환한다.
     *
     * @param isMainCard user.mainCardId 기준 대표(메인) 여부
     */
    public static MyCardSummary toSummary(Card card, boolean isMainCard) {
        return new MyCardSummary(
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
                card.getDesignTemplate(),
                isMainCard,
                card.getIsPublic() != null && card.getIsPublic()
        );
    }

    /**
     * 내 명함 상세 응답으로 변환한다.
     *
     * @param isMainCard user.mainCardId 기준 대표(메인) 여부
     */
    public static MyCardDetailResponse toDetail(Card card, boolean isMainCard) {
        return new MyCardDetailResponse(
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
                card.getDesignTemplate(),
                card.getIsPublic(),
                isMainCard,
                nowUtc()
        );
    }

    /**
     * 내 명함 수정 응답으로 변환한다.
     */
    public static MyCardPatchResponse toPatchResponse(Card card) {
        return new MyCardPatchResponse(
                card.getCardId(),
                nowUtc()
        );
    }

    /**
     * 대표(메인) 명함 설정 응답으로 변환한다.
     */
    public static MyCardDefaultResponse toDefaultResponse(Long mainCardId) {
        return new MyCardDefaultResponse(
                mainCardId,
                nowUtc()
        );
    }

    /**
     * 문자열 타입을 CardType Enum으로 변환한다.
     */
    private static CardType parseType(String raw) {
        if (raw == null) return null;
        return CardType.valueOf(raw);
    }

    /**
     * 현재 시각을 UTC ISO-8601 문자열로 반환한다.
     */
    private static String nowUtc() {
        return UTC.format(Instant.now().atZone(ZoneOffset.UTC));
    }

}
