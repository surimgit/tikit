package com.tikit.backend.domain.ai;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestTemplate;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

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
    public java.util.List<AISearchResponse.Result> searchCards(Long userId, String query) {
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
                log.warn("AI Search returned no data.");
                return java.util.Collections.emptyList();
            }

            log.info("AI Search Response: Found {} candidates.", resp.data().results().size());
            resp.data().results().forEach(r -> log.info(" - Candidate: CardID={}, Score={}", r.card_id(), r.score()));

            // [Filtering] Score threshold to remove irrelevant results
            // 벡터 검색 점수가 매우 낮게 나옴 (약 0.1). 모델 특성상 점수 분포가 낮은 것으로 추정.
            // 검색 필터를 매우 낮게(0.0) 유지하되, 약간의 노이즈 필터링만 적용 (0.05)
            double threshold = 0.05;

            return resp.data().results().stream()
                    .filter(r -> r.score() != null && r.score() >= threshold)
                    .toList();

        } catch (Exception e) {
            log.error("AI Search Failed: {}", e.getMessage());
            // 검색 실패 시 빈 리스트 반환 (혹은 예외 던지기)
            return java.util.Collections.emptyList();
        }
    }

    /**
     * OCR 명함 분석 요청 (MultipartFile 사용 - 동기 호출용)
     */
    public OCRResponse analyzeCardImage(org.springframework.web.multipart.MultipartFile file) {
        try {
            return analyzeCardImage(file.getBytes(), file.getOriginalFilename());
        } catch (Exception e) {
             log.error("Failed to read file bytes: {}", e.getMessage());
             return new OCRResponse("failed", java.util.Collections.emptyList());
        }
    }

    /**
     * OCR 명함 분석 요청 (byte[] 사용 - 비동기 호출용)
     */
    public OCRResponse analyzeCardImage(byte[] fileBytes, String originalFilename) {
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        org.springframework.util.MultiValueMap<String, Object> body = new org.springframework.util.LinkedMultiValueMap<>();
        body.add("file", new org.springframework.core.io.ByteArrayResource(fileBytes) {
            @Override
            public String getFilename() {
                return originalFilename != null ? originalFilename : "card_image.jpg";
            }
        });

        HttpEntity<org.springframework.util.MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

        try {
            return restTemplate.postForObject(
                    aiServiceUrl + "/v1/ocr/analyze",
                    requestEntity,
                    OCRResponse.class);
        } catch (Exception e) {
            log.error("OCR Analysis Failed: {}", e.getMessage());
            return new OCRResponse("failed", java.util.Collections.emptyList());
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
