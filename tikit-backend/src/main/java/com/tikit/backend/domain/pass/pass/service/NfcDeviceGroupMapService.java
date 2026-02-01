package com.tikit.backend.domain.pass.pass.service;


import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.pass.device.dto.NfcDeviceSummary;
import com.tikit.backend.domain.pass.device.entity.NfcDevice;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceDeviceGroupListResponse;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceGroupDeviceListResponse;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceGroupSummary;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroup;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroupMap;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroupMapId;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupMapRepository;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupRepository;
import com.tikit.backend.domain.pass.device.repository.NfcDeviceRepository;
import com.tikit.backend.domain.pass.pass.dto.NfcDeviceGroupMapCreateResponse;
import com.tikit.backend.domain.pass.pass.dto.NfcDeviceGroupMapDeleteResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 권한 그룹-기기 매핑 관리 서비스.
 */
@Service
@RequiredArgsConstructor
public class NfcDeviceGroupMapService {

    private final NfcDeviceGroupRepository nfcDeviceGroupRepository;
    private final NfcDeviceRepository nfcDeviceRepository;
    private final NfcDeviceGroupMapRepository nfcDeviceGroupMapRepository;

    /**
     * 권한 그룹에 기기 매핑 추가
     *
     * <p>기기 소유자만 매핑할 수 있다.</p>
     * */
    @Transactional
    public NfcDeviceGroupMapCreateResponse mapDevice(Long ownerUserId, Long groupId, Long deviceId) {
        if (ownerUserId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "ownerUserId", "empty");
        }

        NfcDeviceGroup group = nfcDeviceGroupRepository.findById(groupId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "groupId", "not_found"));

        NfcDevice device = nfcDeviceRepository.findById(deviceId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "deviceId", "not_found"));

        if (!group.getOwnerUser().getUserId().equals(ownerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "groupId", "not_owner");
        }
        if (!device.getOwnerUser().getUserId().equals(ownerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "deviceId", "not_owner");
        }

        if (nfcDeviceGroupMapRepository.existsByGroup_GroupIdAndDevice_DeviceId(groupId, deviceId)) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "mapping", "duplicate");
        }

        NfcDeviceGroupMap map = NfcDeviceGroupMap.of(group, device);
        nfcDeviceGroupMapRepository.save(map);

        return new NfcDeviceGroupMapCreateResponse(
                groupId,
                deviceId,
                true,
                LocalDateTime.now()
        );
    }

    /**
     * 권한 그룹에 기기 매핑 삭제
     *
     * <p>기기 소유자만 해제할 수 있다.</p>
     * */
    @Transactional
    public NfcDeviceGroupMapDeleteResponse unmapDevice(Long ownerUserId, Long groupId, Long deviceId) {
        if (ownerUserId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "ownerUserId", "empty");
        }

        NfcDeviceGroup group = nfcDeviceGroupRepository.findById(groupId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "groupId", "not_found"));

        NfcDevice device = nfcDeviceRepository.findById(deviceId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "deviceId", "not_found"));

        if (!group.getOwnerUser().getUserId().equals(ownerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "groupId", "not_owner");
        }
        if (!device.getOwnerUser().getUserId().equals(ownerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "deviceId", "not_owner");
        }

        if (!nfcDeviceGroupMapRepository.existsByGroup_GroupIdAndDevice_DeviceId(groupId, deviceId)) {
            throw new ApiException(ErrorCode.ERR_NOT_FOUND, "mapping", "not_found");
        }

        nfcDeviceGroupMapRepository.deleteById(
                new NfcDeviceGroupMapId(groupId, deviceId)
        );

        return new NfcDeviceGroupMapDeleteResponse(
                groupId,
                deviceId,
                true,
                LocalDateTime.now()
        );
    }

    /**
     * 그룹 기준 기기 목록 조회.
     *
     * <p>기기 소유자만 조회 가능.</p>
     */
    @Transactional(readOnly = true)
    public NfcDeviceGroupDeviceListResponse listDevicesByGroup(Long ownerUserId, Long groupId) {
        if (ownerUserId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "ownerUserId", "empty");
        }

        NfcDeviceGroup group = nfcDeviceGroupRepository.findById(groupId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "groupId", "not_found"));

        if (!group.getOwnerUser().getUserId().equals(ownerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "groupId", "not_owner");
        }

        List<NfcDeviceSummary> devices = nfcDeviceGroupMapRepository.findByGroup_GroupId(groupId)
                .stream()
                .map(m -> new NfcDeviceSummary(
                        m.getDevice().getDeviceId(),
                        m.getDevice().getName(),
                        m.getDevice().getDeviceUid(),
                        m.getDevice().getLocationName(),
                        m.getDevice().getStatus() == null ? null : m.getDevice().getStatus().name()
                ))
                .toList();

        return new NfcDeviceGroupDeviceListResponse(groupId, devices, devices.size());
    }

    /**
     * 기기 기준 그룹 목록 조회.
     *
     * <p>기기 소유자만 조회 가능.</p>
     */
    @Transactional(readOnly = true)
    public NfcDeviceDeviceGroupListResponse listGroupsByDevice(Long ownerUserId, Long deviceId) {
        if (ownerUserId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "ownerUserId", "empty");
        }

        NfcDevice device = nfcDeviceRepository.findById(deviceId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "deviceId", "not_found"));

        if (!device.getOwnerUser().getUserId().equals(ownerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "deviceId", "not_owner");
        }

        List<NfcDeviceGroupSummary> groups = nfcDeviceGroupMapRepository.findByDevice_DeviceId(deviceId)
                .stream()
                .map(m -> new NfcDeviceGroupSummary(
                        m.getGroup().getGroupId(),
                        m.getGroup().getName()
                ))
                .toList();

        return new NfcDeviceDeviceGroupListResponse(deviceId, groups, groups.size());
    }
}
