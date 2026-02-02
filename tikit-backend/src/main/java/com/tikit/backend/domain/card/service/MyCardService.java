package com.tikit.backend.domain.card.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.dto.*;
import com.tikit.backend.domain.card.dto.create.MyCardCreateRequest;
import com.tikit.backend.domain.card.dto.create.MyCardCreateResponse;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.mapper.CardMapper;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.notification.entity.NotificationType;
import com.tikit.backend.domain.notification.service.NotificationService;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * 내 명함(MyCard) 서비스
 * */
@Service
@RequiredArgsConstructor
public class MyCardService {

    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    /**
     * 내 명함 목록 조회
     * */
    @Transactional(readOnly = true)
    public MyCardListResponse listMyCards(long userId) {
        User owner = userRepository.findById(userId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND));

        List<Card> cards = cardRepository.findByOwner_UserId(userId);
        List<MyCardSummary> summaries = cards.stream()
                .map(card -> CardMapper.toSummary(card,isMainCard(owner,card)))
                .toList();

        return new MyCardListResponse(summaries,nowUtc());
    }

    /**
     * 내 명함 생성.
     *
     * <p>대표(메인) 명함이 없으면 새 명함을 대표로 설정한다.</p>
     */
    @Transactional
    public MyCardCreateResponse createMyCard(long userId, MyCardCreateRequest req) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        Card card = CardMapper.toEntity(owner, req);
        Card saved = cardRepository.save(card);

        if (owner.getMainCardId() == null) {
            owner.changeMainCardId(saved.getCardId());
        }

        return new MyCardCreateResponse(owner.getMainCardId(), nowUtc());
    }

    /**
     * 내 명함 상세 조회.
     */
    @Transactional(readOnly = true)
    public MyCardDetailResponse getMyCard(long userId, long cardId) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        Card card = cardRepository.findByCardIdAndOwner_UserId(cardId, userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        return CardMapper.toDetail(card, isMainCard(owner, card));
    }

    /**
     * 내 명함 부분 수정.
     *
     * <p>Card 엔티티에 필드별 change 메서드 필요.</p>
     */
    @Transactional
    public MyCardPatchResponse patchMyCard(long userId, long cardId, MyCardPatchRequest req) {
        Card card = cardRepository.findByCardIdAndOwner_UserId(cardId, userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));
        //생각보다 성능에는 영향을 안주고 더 빠르다고 하니 수정필요 Low
        if (req.nickname() != null) card.changeNickname(req.nickname());
        if (req.cardEmail() != null) card.changeCardEmail(req.cardEmail());
        if (req.personPhone() != null) card.changePersonPhone(req.personPhone());
        if (req.companyPhone() != null) card.changeCompanyPhone(req.companyPhone());
        if (req.faxNum() != null) card.changeFaxNum(req.faxNum());
        if (req.position() != null) card.changePosition(req.position());
        if (req.organization() != null) card.changeOrganization(req.organization());
        if (req.address() != null) card.changeAddress(req.address());
        if (req.webUrl() != null) card.changeWebUrl(req.webUrl());
        if (req.introduction() != null) card.changeIntroduction(req.introduction());
        if (req.profileImageUrl() != null) card.changeProfileImageUrl(req.profileImageUrl());
        if (req.designTemplate() != null) card.changeDesignTemplate(req.designTemplate());
        if (req.isPublic() != null) card.changePublic(req.isPublic());

        return CardMapper.toPatchResponse(card);
    }

    /**
     * 내 명함 삭제.
     */
    @Transactional
    public MyCardDeleteResponse deleteMyCard(long userId, long cardId) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        Card card = cardRepository.findByCardIdAndOwner_UserId(cardId, userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        if (owner.getMainCardId() != null && owner.getMainCardId().equals(card.getCardId())) {
            owner.changeMainCardId(null);
        }

        cardRepository.delete(card);

        notificationService.notifyUser(
                userId,
                NotificationType.CARD_DELETED,
                "명함 삭제",
                "내 명함이 삭제되었습니다.",
                "CARD:" + cardId
        );

        return new MyCardDeleteResponse(cardId, nowUtc());
    }

    /**
     * 대표(메인) 명함 설정.
     */
    @Transactional
    public MyCardDefaultResponse setDefaultCard(long userId, long mainCardId) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        Card card = cardRepository.findByCardIdAndOwner_UserId(mainCardId, userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        owner.changeMainCardId(card.getCardId());
        return CardMapper.toDefaultResponse(card.getCardId());
    }

    private boolean isMainCard(User owner, Card card) {
        return owner.getMainCardId() != null && owner.getMainCardId().equals(card.getCardId());
    }

    private String nowUtc() {
        return Instant.now().toString();
    }
}
