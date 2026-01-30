package com.tikit.backend.global.infra.ai;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIServiceClient {

    @Value("${ai.service.url:http://localhost:8000}")
    private String aiServiceUrl;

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

    private void sendRequest(AIIndexRequest request) {
        RestClient restClient = RestClient.create();
        try {
            String response = restClient.post()
                    .uri(aiServiceUrl + "/v1/cards/index")
                    .body(request)
                    .retrieve()
                    .body(String.class);
            log.info("AI Service Response: {}", response);
        } catch (Exception e) {
            log.error("Error connecting to AI Service: {}", e.getMessage());
            // AI 서버 죽어도 메인 로직은 롤백되지 않도록 예외 삼킴 (비동기의 경우)
            // 동기 호출일 경우 throw e;
        }
    }
}
