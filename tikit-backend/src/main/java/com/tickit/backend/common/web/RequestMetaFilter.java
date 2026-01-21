package com.tickit.backend.common.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * 요청 단위 메타데이터 생성 필터.
 *
 * <p>모든 HTTP 요청에 대해 다음 메타데이터를 생성하고,
 * 요청/응답 컨텍스트에 주입한다.</p>
 *
 * <ul>
 *   <li>requestId: 요청 단위 추적용 UUID</li>
 *   <li>timestamp: 요청 발생 시각 (KST, ISO-8601)</li>
 * </ul>
 *
 * <h2>적용 범위</h2>
 * <p>{@link OncePerRequestFilter}를 상속하여
 * 하나의 HTTP 요청당 정확히 한 번만 실행된다.</p>
 *
 * <h2>저장 위치</h2>
 * <ul>
 *   <li>HttpServletRequest attribute
 *     <ul>
 *       <li>{@value #ATTR_REQUEST_ID}</li>
 *       <li>{@value #ATTR_TIMESTAMP}</li>
 *     </ul>
 *   </li>
 *   <li>HTTP Response Header
 *     <ul>
 *       <li>{@code X-Request-ID}</li>
 *     </ul>
 *   </li>
 * </ul>
 *
 * <h2>사용 목적</h2>
 * <ul>
 *   <li>로그 추적(trace) 및 장애 분석</li>
 *   <li>클라이언트-서버 간 요청 상관관계(correlation) 식별</li>
 * </ul>
 *
 * <h2>Swagger(OpenAPI) 관련</h2>
 * <p>본 필터는 Swagger 문서에 직접 노출되지 않는다.
 * 다만 {@code X-Request-ID} 헤더가 함께 반환된다는 점을
 * API 규약 문서에서 명시하는 것이 권장된다.</p>
 */
@Component
public class RequestMetaFilter extends OncePerRequestFilter {

    /**
     * HttpServletRequest attribute key: requestId.
     */
    public static final String ATTR_REQUEST_ID = "REQUEST_ID";

    /**
     * HttpServletRequest attribute key: timestamp.
     */
    public static final String ATTR_TIMESTAMP = "TIMESTAMP";

    /**
     * 기본 시간대: Asia/Seoul(KST).
     */
    private static final ZoneId KST = ZoneId.of("Asia/Seoul");

    /**
     * ISO-8601 offset datetime formatter.
     */
    private static final DateTimeFormatter ISO_OFFSET =
            DateTimeFormatter.ISO_OFFSET_DATE_TIME;

    /**
     * 요청 필터링 로직.
     *
     * <p>요청 시작 시점에 UUID 기반 requestId와
     * 현재 시각(timestamp)을 생성하여 request attribute에 저장하고,
     * response header에 {@code X-Request-ID}를 추가한다.</p>
     */
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String requestId = UUID.randomUUID().toString();
        String timestamp = OffsetDateTime.now(KST).format(ISO_OFFSET);

        request.setAttribute(ATTR_REQUEST_ID, requestId);
        request.setAttribute(ATTR_TIMESTAMP, timestamp);

        response.setHeader("X-Request-ID", requestId);

        filterChain.doFilter(request, response);
    }
}
