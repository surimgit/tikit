package com.tikit.backend.domain.chat.controller;

import com.tikit.backend.domain.chat.dto.ChatMessageDto;
import com.tikit.backend.domain.chat.dto.ChatReadDto;
import com.tikit.backend.domain.chat.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Controller
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    // 프론트에서 "/pub/chat/message"로 메시지를 보내면 이 메서드가 실행됨
    @MessageMapping("/chat/message")
    public void message(@Payload ChatMessageDto message) {

        // 3. 시스템 메시지 처리 (입장)
        if (ChatMessageDto.MessageType.SYSTEM.equals(message.getType())) {
            chatService.enterChatRoom(message.getRoomId());
        }

        try {
            chatService.sendMessage(message); // Redis 전송
            chatService.saveMessage(message); // DB 저장
        } catch (Exception e) {
            log.error("메시지 저장 실패: {}", e.getMessage());
        }

    }

    @MessageMapping("/chat/read")
    public void read(@Payload ChatReadDto readDto) {
        // 읽음 처리는 DB에 메시지로 쌓는 게 아니라, 사용자 상태만 업데이트함
        chatService.markAsRead(readDto.getRoomId(), readDto.getSenderId(), readDto.getMessageId());
    }
}