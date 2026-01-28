package com.tikit.backend.domain.chat.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tikit.backend.domain.chat.dto.ChatMessageDto;
import com.tikit.backend.domain.chat.dto.ChatRoomListDto;
import com.tikit.backend.domain.chat.dto.ChatRoomListUpdateDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class RedisSubscriber implements MessageListener {

    private final ObjectMapper objectMapper;
    private final RedisTemplate<String, Object> redisTemplate;
    private final SimpMessageSendingOperations messagingTemplate;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            // 1. Redis에서 온 메시지(JSON)를 String으로 변환
            String publishMessage = (String) redisTemplate.getStringSerializer().deserialize(message.getBody());

            String topicName = new String(message.getChannel());

            log.info("Redis 수신 Topic: {}, Msg: {}", topicName, publishMessage);
            // 갱신 알림
            if(topicName.startsWith("account.")) {
                // 2. JSON String을 ChatRoomListUpdateDto 객체로 변환
                ChatRoomListUpdateDto updateDto = objectMapper.readValue(publishMessage, ChatRoomListUpdateDto.class);

                String subAddress = "/sub/" + topicName.replace(".", "/");

                // 3. Websocket 구독자들에게 채팅 메시지 발송 (/sub/chat/room/{roomId})
                messagingTemplate.convertAndSend(subAddress, updateDto);
                log.info("알림 전송 시도 -> {}", subAddress);
            }
            else { // 일반 채팅 메시지
                ChatMessageDto chatMessage = objectMapper.readValue(publishMessage, ChatMessageDto.class);

                messagingTemplate.convertAndSend("/sub/chat/room/" + chatMessage.getRoomId(), chatMessage);
            }

        } catch (Exception e) {
            log.error("처리 실패: {}", e.getMessage());
        }
    }
}