package com.tikit.backend.domain.pass.pass.repository;

import com.tikit.backend.domain.pass.pass.entity.AccessPass;
import com.tikit.backend.domain.pass.pass.entity.AccessPassStatus;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * 출입증 Repository.
 */
public interface AccessPassRepository extends JpaRepository<AccessPass, Long> {

    /**
     * nfc_uuid로 출입증 조회.
     */
    Optional<AccessPass> findByNfcUuid(String nfcUuid);

    /**
     * 특정 카드의 상태별 출입증 목록 조회.
     */
    List<AccessPass> findByCard_CardIdAndStatusIn(Long cardId, List<AccessPassStatus> statuses);

    /**
     * 특정 그룹의 만료된 출입증 조회(정리용).
     */
    List<AccessPass> findByGroup_GroupIdAndEndAtBefore(Long groupId, LocalDateTime time);

    /**
     * 유저의 카드목록 조회
     * */
    List<AccessPass> findByCard_Owner_UserIdAndStatusIn(Long ownerId, List<AccessPassStatus> statuses);

    /**
     * 그룹 내 ACTIVE/PENDING 출입증을 일괄 REVOKED 처리.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
              update AccessPass p
                 set p.status = com.tikit.backend.domain.pass.pass.entity.AccessPassStatus.REVOKED,
                     p.revokedAt = :revokedAt,
                     p.revokedReason = :reason
               where p.group.groupId = :groupId
                 and p.status in :statuses
              """)
    void revokeGroupPasses(
            @Param("groupId") Long groupId,
            @Param("revokedAt") LocalDateTime revokedAt,
            @Param("reason") String reason,
            @Param("statuses") List<AccessPassStatus> statuses
    );
}
