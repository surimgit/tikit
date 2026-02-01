package com.tikit.backend.domain.pass.group.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.io.Serializable;


/**
 * NFC 권한 그룹-기기 매핑 엔티티
 * */
@Embeddable
@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
@AllArgsConstructor
@EqualsAndHashCode
public class NfcDeviceGroupMapId implements Serializable {
    @Column(name = "group_id")
    private Long groupId;

    @Column(name = "device_id")
    private Long deviceId;
}
