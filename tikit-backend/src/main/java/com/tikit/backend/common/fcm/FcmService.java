package com.tikit.backend.common.fcm;


import com.google.firebase.messaging.*;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import org.hibernate.engine.jdbc.batch.spi.Batch;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.Map;

/**
 * FCM 전송 서비스.
 *
 * <p>notification + data 혼합 payload 방식으로 전송한다.</p>
 */
@Slf4j
@Service
public class FcmService {
    /**
     * 단일 토큰으로 알림 전송.
     *
     * @param token FCM 토큰
     * @param title 알림 제목
     * @param body 알림 본문
     * @param data data payload (추가 정보)
     * @return Firebase 메시지 ID
     */
    public String sendToToken(String token, String title, String body,
                              Map<String, String> data){

        log.info("FCM_SEND_START tokenPresent={}, title={}", token != null && !token.isBlank(), title);
        if(token == null || token.isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"fcmToken","required");
        }

        Notification notification = Notification.builder()
                .setTitle(title)
                .setBody(body)
                .build();

        Message message = Message.builder()
                .setToken(token)
                .setNotification(notification)
                .putAllData(data)
                .build();

        try{
            String messageId = FirebaseMessaging.getInstance().send(message);
            log.info("FCM_SEND_OK messageId={}", messageId);
            return messageId;
        }catch (FirebaseMessagingException e){
            log.warn("FCM_SEND_FAIL firebase_error={}", e.getMessage());
            throw new ApiException(ErrorCode.ERR_INTERNAL,"fcm","firebase_failed",e);
        } catch (Exception e){
            log.warn("FCM_SEND_FAIL error={}", e.getMessage());
            throw new ApiException(ErrorCode.ERR_INTERNAL,"fcm","send_failed",e);
        }
    }

    public void sendToTokenList(List<String>tokens, String title, String body, Map<String, String> data){
        if(tokens == null || tokens.isEmpty()){
            return;
        }

        Notification notification = Notification.builder()
                .setTitle(title)
                .setBody(body)
                .build();

        MulticastMessage message = MulticastMessage.builder()
                .addAllTokens(tokens)
                .setNotification(notification)
                .putAllData(data)
                .build();

        try {
            BatchResponse response = FirebaseMessaging.getInstance().sendMulticast(message);
            log.info("FCM 단체 전송 완료: 성공 {}, 실패 {}", response.getSuccessCount(), response.getFailureCount());
        }catch(FirebaseMessagingException e){
            log.error("FCM 단체 전송 중 에러 발생", e);
        }
    }
}
