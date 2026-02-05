package com.tikit.backend.common.fcm;

import javax.annotation.PostConstruct;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

/**
 * 테스트 환경용 가짜 Firebase 설정
 * 실제 Firebase 연결을 시도하지 않음
 */
@Profile("test")
@Configuration
public class FirebaseTestConfig {

    @PostConstruct
    public void init() {
        // 테스트 환경에서는 Firebase 초기화를 건너뜁니다.
    }
}
