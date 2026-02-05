package com.tikit.backend.domain.pass.security.repository;

import com.tikit.backend.domain.pass.security.entity.SecurityTeamMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * 보안팀 멤버 Repository.
 */
public interface SecurityTeamMemberRepository extends JpaRepository<SecurityTeamMember, Long> {

    /**
     * 소유자 기준 활성 보안팀 목록 조회.
     */
    List<SecurityTeamMember> findByOwnerUser_UserIdAndActiveTrue(Long ownerUserId);

    /**
     * 보안팀 멤버 기준 활성 소유자 목록 조회.
     */
    List<SecurityTeamMember> findByUser_UserIdAndActiveTrue(Long userId);

    /**
     * 소유자 기준 보안팀 멤버 존재 여부.
     */
    boolean existsByOwnerUser_UserIdAndUser_UserId(Long ownerUserId, Long userId);

    /**
     * 소유자 기준 활성 보안팀 멤버 존재 여부.
     */
    boolean existsByOwnerUser_UserIdAndUser_UserIdAndActiveTrue(Long ownerUserId, Long userId);

    /**
     * 소유자 기준 보안팀 ID
     * */
    Optional<SecurityTeamMember> findByOwnerUser_UserIdAndUser_UserId(Long ownerUserId, Long userId);

}