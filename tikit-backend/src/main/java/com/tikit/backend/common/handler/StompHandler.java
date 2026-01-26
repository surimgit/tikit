package com.tikit.backend.common.handler;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.HashMap;
import java.util.List;
import java.util.Map;


@Slf4j
@Component
@RequiredArgsConstructor
@Order(Ordered.HIGHEST_PRECEDENCE + 99)
public class StompHandler implements ChannelInterceptor {

    private final JwtDecoder jwtDecoder;

    @Override
    public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
        StompHeaderAccessor accessor =
                StompHeaderAccessor.wrap(message);

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            List<String> authHeaders = accessor.getNativeHeader("Authorization");
            if (authHeaders == null || authHeaders.isEmpty()) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
            }

            String bearer = authHeaders.getFirst();
            if (!StringUtils.hasText(bearer) || !bearer.startsWith("Bearer ")) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
            }

            String token = bearer.substring(7);

            try {
                Jwt jwt = jwtDecoder.decode(token);
                String userId = jwt.getSubject();
                if (!StringUtils.hasText(userId)) {
                    throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
                }
                accessor.setUser(() -> userId);
                Map<String, Object> attrs = accessor.getSessionAttributes();
                if (attrs == null) {
                    attrs = new HashMap<>();
                    accessor.setSessionAttributes(attrs);
                }
                attrs.put("userId", userId);
            } catch (JwtException e) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
            }
        }

        return message;
    }
}