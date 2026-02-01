package com.tikit.backend.domain.chat.controller;

import com.tikit.backend.domain.chat.dto.ChatMessageDto;
import com.tikit.backend.domain.chat.service.ChatService;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;
import java.util.Map;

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

}