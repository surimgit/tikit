package com.tikit.backend.domain.pass.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.pass.dto.*;
import com.tikit.backend.domain.pass.entity.AccessPass;
import com.tikit.backend.domain.pass.entity.AccessPassStatus;
import com.tikit.backend.domain.pass.entity.NfcDeviceGroup;
import com.tikit.backend.domain.pass.repository.AccessPassRepository;
import com.tikit.backend.domain.pass.repository.NfcDeviceGroupMapRepository;
import com.tikit.backend.domain.pass.repository.NfcDeviceGroupRepository;
import com.tikit.backend.domain.pass.repository.NfcDeviceRepository;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * 출입권 임시발행증 / Token 처리 서비스
 * */
@Service
@RequiredArgsConstructor
public class PassService {

    //ticket ttl 설정
    private static final Duration TICKET_TTL = Duration.ofMinutes(30);
    protected static final Duration MAX_TOKEN_TTL = Duration.ofDays(14);

    private final PassRedisService passRedisService;
    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final NfcDeviceRepository nfcDeviceRepository;
    private final NfcDeviceGroupRepository nfcDeviceGroupRepository;
    private final NfcDeviceGroupMapRepository nfcDeviceGroupMapRepository;
    private final AccessPassRepository accessPassRepository;

    /**
     * 출입 티켓 발급
     * */
    public PassTicketIssueResponse issueTicket(Long issuerUserId, PassTicketIssueRequest req){
        if(issuerUserId == null){
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED,"issuerUserId","empty");
        }
        if(req.startAt().isAfter(req.endAt())){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"endAt","before_startAt");
        }

        LocalDateTime now = LocalDateTime.now();
        if(req.endAt().isBefore(now)){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"endAt","expired");
        }
        if(Duration.between(now, req.endAt()).compareTo(TICKET_TTL) > 0){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"endAt","over_max_ttl");
        }

        Card card = cardRepository.findById(req.cardId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"cardId","not_found"));

        NfcDeviceGroup group = nfcDeviceGroupRepository.findById(req.groupId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"groupId","not_found"));

        if(!group.getOwnerUser().getUserId().equals(issuerUserId)){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"groupId","not_owner");
        }

        PassTicketPayload payload = new PassTicketPayload(
                issuerUserId,
                card.getCardId(),
                group.getGroupId(),
                req.startAt(),
                req.endAt(),
                req.isMaster() != null && req.isMaster(),
                null
        );

        String ticketId = passRedisService.issueTicket(payload,TICKET_TTL);
        return new PassTicketIssueResponse(ticketId,now.plusSeconds(TICKET_TTL.getSeconds()));
    }

    /**
     * 티켓 교환(출입 토큰 발급)
     * */
    @Transactional
    public PassTicketExchangeResponse exchangeTicket(Long issuerUserId, PassTicketExchangeRequest req){
        PassTicketPayload ticket = passRedisService.consumeTicket(req.ticketId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"ticketId","expired_or_invalid"));

        if(!ticket.issuerUserId().equals(issuerUserId)){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"ticketId","not_owner");
        }

        NfcDeviceGroup group = nfcDeviceGroupRepository.findById(ticket.groupId())
                .orElseThrow(()-> new ApiException(ErrorCode.ERR_NOT_FOUND,"groupId","not_found"));

        User issuer = userRepository.findById(ticket.issuerUserId())
                .orElseThrow(()-> new ApiException(ErrorCode.ERR_NOT_FOUND,"issuerUserId","not_found"));

        Card card = cardRepository.findById(ticket.cardId())
                .orElseThrow(()-> new ApiException(ErrorCode.ERR_NOT_FOUND,"cardId","not_found"));

        LocalDateTime now = LocalDateTime.now();
        AccessPassStatus status;

        if(now.isBefore(ticket.startAt())){
            status = AccessPassStatus.PENDING;
        }else if(now.isAfter(ticket.endAt())){
            status = AccessPassStatus.EXPIRED;
        } else {
            status = AccessPassStatus.ACTIVE;
        }

        String nfcUuid = UUID.randomUUID().toString().replace("-", "");
        PassTokenPayload tokenPayload = new PassTokenPayload(
                card.getCardId(),
                group.getGroupId(),
                issuer.getUserId(),
                group.getOwnerUser().getUserId(),
                ticket.startAt(),
                ticket.endAt(),
                ticket.isMaster()
        );

        passRedisService.storeToken(nfcUuid, tokenPayload);

        AccessPass pass = AccessPass.builder()
                .card(card)
                .group(group)
                .issuerUser(issuer)
                .nfcUuid(nfcUuid)
                .isMaster(ticket.isMaster())
                .startAt(ticket.startAt())
                .endAt(ticket.endAt())
                .status(status)
                .build();

        accessPassRepository.save(pass);

        return new PassTicketExchangeResponse(nfcUuid, ticket.startAt(), ticket.endAt(), group.getGroupId());
    }

    /**
     * 태깅 검증
     * */
    @Transactional
    public PassVerifyResponse verifyTag(String deviceToken, PassVerifyRequest req){
        if(deviceToken == null || deviceToken.isBlank()){
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED,"deviceToken","empty");
        }
    }
}
