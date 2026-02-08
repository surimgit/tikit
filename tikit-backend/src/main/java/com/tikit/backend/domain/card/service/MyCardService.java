package com.tikit.backend.domain.card.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.dto.*;
import com.tikit.backend.domain.card.dto.create.MyCardCreateRequest;
import com.tikit.backend.domain.card.dto.create.MyCardCreateResponse;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.entity.CardHistory;
import com.tikit.backend.domain.card.mapper.CardMapper;
import com.tikit.backend.domain.card.repository.CardHistoryRepository;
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
import java.util.Objects;

/**
 * 내 명함(MyCard) 서비스
 * */
@Service
@RequiredArgsConstructor
public class MyCardService {

    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final CardHistoryRepository cardHistoryRepository;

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
        if (req.nickname() != null) {
            saveHistoryIfChanged(card, "nickname", card.getNickname(), req.nickname());
            card.changeNickname(req.nickname());
        }

        if (req.cardEmail() != null) {
            saveHistoryIfChanged(card, "cardEmail", card.getCardEmail(), req.cardEmail());
            card.changeCardEmail(req.cardEmail());
        }

        if (req.personPhone() != null) {
            saveHistoryIfChanged(card, "personPhone", card.getPersonPhone(), req.personPhone());
            card.changePersonPhone(req.personPhone());
        }

        if (req.companyPhone() != null) {
            saveHistoryIfChanged(card, "companyPhone", card.getCompanyPhone(), req.companyPhone());
            card.changeCompanyPhone(req.companyPhone());
        }

        if (req.faxNum() != null) {
            saveHistoryIfChanged(card, "faxNum", card.getFaxNum(), req.faxNum());
            card.changeFaxNum(req.faxNum());
        }

        if (req.position() != null) {
            saveHistoryIfChanged(card, "position", card.getPosition(), req.position());
            card.changePosition(req.position());
        }

        if (req.organization() != null) {
            saveHistoryIfChanged(card, "organization", card.getOrganization(), req.organization());
            card.changeOrganization(req.organization());
        }

        if (req.address() != null) {
            saveHistoryIfChanged(card, "address", card.getAddress(), req.address());
            card.changeAddress(req.address());
        }

        if (req.webUrl() != null) {
            saveHistoryIfChanged(card, "webUrl", card.getWebUrl(), req.webUrl());
            card.changeWebUrl(req.webUrl());
        }

        if (req.introduction() != null) {
            saveHistoryIfChanged(card, "introduction", card.getIntroduction(), req.introduction());
            card.changeIntroduction(req.introduction());
        }

        if (req.profileImageUrl() != null) {
            saveHistoryIfChanged(card, "profileImageUrl", card.getProfileImageUrl(), req.profileImageUrl());
            card.changeProfileImageUrl(req.profileImageUrl());
        }

        if (req.designTemplate() != null) {
            saveHistoryIfChanged(card, "designTemplate",
                    String.valueOf(card.getDesignTemplate()),
                    String.valueOf(req.designTemplate()));
            card.changeDesignTemplate(req.designTemplate());
        }

        if (req.isPublic() != null) {
            saveHistoryIfChanged(card, "isPublic",
                    String.valueOf(card.getIsPublic()),
                    String.valueOf(req.isPublic()));
            card.changePublic(req.isPublic());
        }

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

    private void saveHistoryIfChanged(Card card, String fieldName, String oldValue, String newValue) {
        // 둘 다 null이면 변경 없음
        if (oldValue == null && newValue == null) return;

        // 값이 같으면 변경 없음
        if (Objects.equals(oldValue, newValue)) return;

        // 다르면 저장!
        CardHistory history = CardHistory.builder()
                .card(card)
                .fieldName(fieldName)
                .oldValue(oldValue)
                .newValue(newValue)
                .build();

        cardHistoryRepository.save(history);
    }

    /**
     * 내 명함 히스토리 조회
     */
    @Transactional(readOnly = true)
    public List<CardHistoryResponse> getCardHistory(long userId, long cardId) {
        // 1. 내 명함인지 검증 (주인이 아니면 에러 뱉음)
        Card card = cardRepository.findByCardIdAndOwner_UserId(cardId, userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        // 2. 히스토리 조회 (최신순)
        List<CardHistory> historyList = cardHistoryRepository.findByCard_CardIdOrderByCreatedAtDesc(cardId);

        // 3. DTO 변환
        return historyList.stream()
                .map(CardHistoryResponse::from)
                .toList();
    }

    private boolean isMainCard(User owner, Card card) {
        return owner.getMainCardId() != null && owner.getMainCardId().equals(card.getCardId());
    }

    private String nowUtc() {
        return Instant.now().toString();
    }
}
