package com.tikit.backend.domain.pass.group.entity;


import com.tikit.backend.domain.pass.device.entity.NfcDevice;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * NFC 권한 그룹-기기 매핑 엔티티
 * */
@Entity
@Table(name = "nfc_device_group_map",
        indexes = {
            @Index(name = "idx_group_map_device", columnList = "device_id")
        }
)
@Getter
@Builder
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
@AllArgsConstructor(access = lombok.AccessLevel.PRIVATE)
@Schema(name = "NFCDeviceGroupMap", description = "권한 그룹-기기 매핑")
public class NfcDeviceGroupMap {

    @EmbeddedId
    private NfcDeviceGroupMapId id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("groupId")
    @JoinColumn(name = "group_id",nullable = false)
    private NfcDeviceGroup group;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("deviceId")
    @JoinColumn(name = "device_id",nullable = false)
    private NfcDevice device;

    /**
     * 정적 팩토리
     * */
    public static NfcDeviceGroupMap of(NfcDeviceGroup group, NfcDevice device){
        return NfcDeviceGroupMap.builder()
                .id(new NfcDeviceGroupMapId(group.getGroupId(), device.getDeviceId()))
                .group(group)
                .device(device)
                .build();
    }
}
