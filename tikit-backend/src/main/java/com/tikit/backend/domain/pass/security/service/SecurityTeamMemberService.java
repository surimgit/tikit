package com.tikit.backend.domain.pass.security.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.pass.security.dto.SecurityTeamMemberCreateRequest;
import com.tikit.backend.domain.pass.security.dto.SecurityTeamMemberListResponse;
import com.tikit.backend.domain.pass.security.dto.SecurityTeamMemberResponse;
import com.tikit.backend.domain.pass.security.entity.SecurityTeamMember;
import com.tikit.backend.domain.pass.security.repository.SecurityTeamMemberRepository;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 보안팀 멤버 관리 서비스
 * */
@Service
@RequiredArgsConstructor
public class SecurityTeamMemberService {

    private final SecurityTeamMemberRepository securityTeamMemberRepository;
    private final UserRepository userRepository;

    @Transactional
    public SecurityTeamMemberResponse addMember(long ownerUserId, SecurityTeamMemberCreateRequest req){
        if(req.memberUserId() == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"memberUserId","required");
        }
        if(req.memberUserId().equals(ownerUserId)){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"memberUserId","self_not_allowed");
        }

        User owner = userRepository.findById(ownerUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"ownerUserId","not_found"));
        User member = userRepository.findById(req.memberUserId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"memberUserId","not_found"));

        SecurityTeamMember existing = securityTeamMemberRepository
                .findByOwnerUser_UserIdAndUser_UserId(ownerUserId, req.memberUserId())
                .orElse(null);

        if(existing != null){
            if(Boolean.TRUE.equals(existing.getActive())){
                throw new ApiException(ErrorCode.ERR_CONFLICT,"memberUserId","already_member");
            }
            existing.changeActive(true);
            return new SecurityTeamMemberResponse(
                    existing.getUser().getUserId(),
                    existing.getActive(),
                    existing.getCreatedAt().toString()
            );
        }

        SecurityTeamMember created = SecurityTeamMember.builder()
                .ownerUser(owner)
                .user(member)
                .active(true)
                .build();

        SecurityTeamMember saved = securityTeamMemberRepository.save(created);

        return new SecurityTeamMemberResponse(
                saved.getUser().getUserId(),
                saved.getActive(),
                saved.getCreatedAt().toString()
        );
    }

    @Transactional(readOnly = true)
    public SecurityTeamMemberListResponse listMembers(long ownerUserId) {
        List<SecurityTeamMemberResponse> items = securityTeamMemberRepository
                .findByOwnerUser_UserIdAndActiveTrue(ownerUserId)
                .stream()
                .map(m -> new SecurityTeamMemberResponse(
                        m.getUser().getUserId(),
                        m.getActive(),
                        m.getCreatedAt().toString()
                ))
                .toList();

        return new SecurityTeamMemberListResponse(items);
    }

    @Transactional
    public void removeMember(long ownerUserId, long memberUserId) {
        SecurityTeamMember existing = securityTeamMemberRepository
                .findByOwnerUser_UserIdAndUser_UserId(ownerUserId, memberUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "memberUserId", "not_found"));

        if (Boolean.TRUE.equals(existing.getActive())) {
            existing.changeActive(false);
        }
    }
}