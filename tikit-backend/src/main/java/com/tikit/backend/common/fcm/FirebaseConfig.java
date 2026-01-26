package com.tikit.backend.common.fcm;

import java.io.IOException;
import java.io.InputStream;

import javax.annotation.PostConstruct;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ResourceLoader;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;

import lombok.RequiredArgsConstructor;

/**
 * Firebase Admin SDK 초기화 설정
 * <p>환경변수 / 설정 파일에 등록된 서비스 계정키 경로를 사용한다.</p>
 * */
@Profile("!test")
@Configuration
@RequiredArgsConstructor
public class FirebaseConfig {
    private final FirebaseProperties firebaseProperties;
    private final ResourceLoader resourceLoader;

    /**
     * 애플리케이션 시작 시 FirebaseApp을 초기화한다.
     * */
    @PostConstruct
    public void initFirebase(){
        String credentialsPath=firebaseProperties.getCredentialsPath();
        if(credentialsPath==null || credentialsPath.isBlank()){
            throw new ApiException(ErrorCode.ERR_INTERNAL,"firebase.credentialsPath","required");
        }
        try(InputStream serviceAccount = resourceLoader.getResource(credentialsPath).getInputStream()){
            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                    .build();
            if(FirebaseApp.getApps().isEmpty()){
                FirebaseApp.initializeApp(options);
            }
        }catch (IOException e){
            throw new ApiException(ErrorCode.ERR_INTERNAL,"firebase.credentialsPath","init_failed");
        }
    }
}
