package com.tikit.backend.domain.pass.repository;

import com.tikit.backend.domain.pass.entity.NfcDeviceGroupMap;
import com.tikit.backend.domain.pass.entity.NfcDeviceGroupMapId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 권한 그룹-기기 매핑 Repository.
 */
public interface NfcDeviceGroupMapRepository extends JpaRepository<NfcDeviceGroupMap, NfcDeviceGroupMapId> {

    /**
     * 특정 그룹에 속한 기기 매핑 목록 조회.
     */
    List<NfcDeviceGroupMap> findByGroup_GroupId(Long groupId);

    /**
     * 특정 기기가 특정 그룹에 속하는지 여부.
     */
    boolean existsByGroup_GroupIdAndDevice_DeviceId(Long groupId, Long deviceId);
}
