package com.tikit.backend.common.fcm;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Firebase 설정 값 바인딩
 * */
@Component
@Getter
@Setter
@ConfigurationProperties(prefix = "firebase")
public class FirebaseProperties {
    /**
     * 서비스 계정 키(JSON) 파일 경로
     */
    private String credentialsPath;
}
