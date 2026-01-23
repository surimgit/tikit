package com.tikit.backend.common.fcm;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.Value;
import org.springframework.context.annotation.Configuration;

import javax.annotation.PostConstruct;
import java.io.FileInputStream;
import java.io.IOException;

/**
 * Firebase Admin SDK 초기화 설정
 *
 * <p>환경변수로 주입된 서비스 계정 JSON 경로를 사용한다</p>
 * */
@Configuration
@RequiredArgsConstructor
public class credentialsPath {

    private final FirebaseProperties properties;

    /**
     * 애플리케이션 시작 시 FirebaseApp을 초기화한다.
     */
    @PostConstruct
    public void initFirebase(){
        String credentialsPath = properties.getCredentialsPath();
        //비었으면 바로 서버 종료
        if (credentialsPath == null ||
                credentialsPath.isBlank()) {
            throw new ApiException(ErrorCode.ERR_INTERNAL,
                    "firebase.credentialsPath", "required");
        }
        //비밀 키 파일 가져오기
        try (FileInputStream serviceAccount = new
                FileInputStream(credentialsPath)) {
            FirebaseOptions options =
                    FirebaseOptions.builder()
                            .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                            .build();
            //한번 초기화 했으면 스킵
            if (FirebaseApp.getApps().isEmpty()) {
                FirebaseApp.initializeApp(options);
            }
          //에러 짬통
        } catch (IOException e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL,
                    "firebase", "init_failed");
        }
    }

}
