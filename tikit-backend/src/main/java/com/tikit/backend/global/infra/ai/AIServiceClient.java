package com.tikit.backend.global.infra.ai;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIServiceClient {

    @Value("${ai.service.url:http://localhost:8000}")
    private String aiServiceUrl;

    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper;
    private final RestClient.Builder restClientBuilder; // Keep for searchCardIds if needed

    public void indexCard(AIIndexRequest request) {
        // 동기 호출 버전 (필요시 사용)
        sendRequest(request);
    }

    @Async
    public void indexCardAsync(AIIndexRequest request) {
        // 비동기 호출 버전
        try {
            sendRequest(request);
        } catch (Exception e) {
            log.error("Failed to index card asynchronously: {}", e.getMessage());
        }
    }

    /**
     * AI 검색 요청. 동기 호출 권장 (사용자가 결과 기다림)
     */
    public java.util.List<Long> searchCardIds(Long userId, String query) {
        AISearchRequest req = AISearchRequest.builder()
                .user_id(userId)
                .query(query)
                .top_k(10) // 기본 10개
                .build();

        // Use RestTemplate for consistency and to avoid 422 errors
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        try {
            String requestBody = objectMapper.writeValueAsString(req);
            log.info("Sending AI Search Request: {}", requestBody);

            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

            AISearchResponse resp = restTemplate.postForObject(
                    aiServiceUrl + "/v1/cards/search",
                    entity,
                    AISearchResponse.class);

            if (resp == null || resp.data() == null || resp.data().results() == null) {
                return java.util.Collections.emptyList();
            }

            return resp.data().results().stream()
                    .map(AISearchResponse.Result::card_id)
                    .toList();

        } catch (Exception e) {
            log.error("AI Search Failed: {}", e.getMessage());
            // 검색 실패 시 빈 리스트 반환 (혹은 예외 던지기)
            return java.util.Collections.emptyList();
        }
    }

    private void sendRequest(AIIndexRequest request) {
        // Use RestTemplate for explicit control over headers and body
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        try {
            String requestBody = objectMapper.writeValueAsString(request);
            log.info("Sending AI Indexing Request: {}", requestBody);

            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);

            String response = restTemplate.postForObject(
                    aiServiceUrl + "/v1/cards/index",
                    entity,
                    String.class);
            log.info("AI Service Response: {}", response);
        } catch (Exception e) {
            log.error("Error connecting to AI Service: {}", e.getMessage());
            // AI 서버 죽어도 메인 로직은 롤백되지 않도록 예외 삼킴 (비동기의 경우)
        }
    }
}
