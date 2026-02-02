package com.tikit.backend.domain.pass.group.repository;

import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroupMap;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroupMapId;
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
     * 특정 기기에 속한 그룹 매핑 목록 조회.
     */
    List<NfcDeviceGroupMap> findByDevice_DeviceId(Long deviceId);

    /**
     * 특정 기기가 특정 그룹에 속하는지 여부.
     */
    boolean existsByGroup_GroupIdAndDevice_DeviceId(Long groupId, Long deviceId);
}
