package com.tikit.backend.common.fcm;


import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingException;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * FCM 전송 서비스.
 *
 * <p>notification + data 혼합 payload 방식으로 전송한다.</p>
 */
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
            return FirebaseMessaging.getInstance().send(message);
        }catch (FirebaseMessagingException e){
          throw new ApiException(ErrorCode.ERR_INTERNAL,"fcm","firebase_failed",e);
        } catch (Exception e){
            throw new ApiException(ErrorCode.ERR_INTERNAL,"fcm","send_failed",e);
        }
    }
}
