package com.tikit.backend.domain.pass.repository;

import com.tikit.backend.domain.pass.entity.AccessPass;
import com.tikit.backend.domain.pass.entity.AccessPassStatus;
import org.springframework.data.jpa.repository.JpaRepository;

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
}
