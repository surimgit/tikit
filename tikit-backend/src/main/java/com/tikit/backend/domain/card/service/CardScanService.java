package com.tikit.backend.domain.card.service;

import com.tikit.backend.domain.card.dto.scan.CardScanRequest;
import com.tikit.backend.domain.card.dto.scan.CardScanResponse;
import com.tikit.backend.domain.card.dto.scan.CardScanResultResponse;
import com.tikit.backend.domain.card.dto.scan.ScanStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDateTime; // Import LocalDateTime (or use String/Instance if occurredAt is strict)
import java.time.format.DateTimeFormatter; // Import if formatting is needed
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CompletableFuture;

import com.tikit.backend.domain.ai.AIServiceClient;
import com.tikit.backend.domain.ai.OCRResponse;

@Service
public class CardScanService {

    // 임시 메모리 저장소 (DB 연동 전 테스트용)
    private final Map<String, CardScanResultResponse> scanResults = new ConcurrentHashMap<>();
    private final AIServiceClient aiServiceClient;

    public CardScanService(AIServiceClient aiServiceClient) {
        this.aiServiceClient = aiServiceClient;
    }

    public CardScanResponse requestScan(CardScanRequest request) {
        // 1. Job ID 생성
        String jobId = "job_" + UUID.randomUUID().toString().substring(0, 8);
        
        // 2. 초기 상태 저장 (PROCESSING)
        CardScanResultResponse initialStatus = new CardScanResultResponse(
            jobId, 
            ScanStatus.PROCESSING, 
            null, null, null, null, null, 
            List.of(), 
            LocalDateTime.now().toString()
        );
        scanResults.put(jobId, initialStatus);

        // 3. 비동기 OCR 처리 시작 (실제 AI 서비스 호출)
        try {
            // [중요] 비동기 처리 시 MultipartFile 스트림이 닫히는 문제 방지
            // 동기적으로 파일 데이터를 읽어서 넘겨줌
            byte[] fileBytes = request.getFile().getBytes();
            String originalFilename = request.getFile().getOriginalFilename();
            
            CompletableFuture.runAsync(() -> processOCR(jobId, fileBytes, originalFilename));
        } catch (Exception e) {
            e.printStackTrace();
            handleFailure(jobId);
        }

        return new CardScanResponse(
            jobId, 
            ScanStatus.PROCESSING, 
            null, null, null, null, null, null, null, null, null,
            LocalDateTime.now().toString()
        );
    }

    public CardScanResultResponse getScanResult(String jobId) {
        // 폴링 요청 시 현재 상태 리턴
        return scanResults.get(jobId);
    }

    private void processOCR(String jobId, byte[] fileBytes, String originalFilename) {
        try {
            // AI 서버로 이미지 전송 및 분석 요청 (byte array 사용)
            OCRResponse ocrResponse = aiServiceClient.analyzeCardImage(fileBytes, originalFilename);
            
            if ("success".equals(ocrResponse.status())) {
                // OCR 결과를 도메인 모델로 변환
                List<CardScanResultResponse.ScanItem> items = ocrResponse.results().stream()
                    .map(r -> new CardScanResultResponse.ScanItem(r.text(), r.label(), r.confidence()))
                    .toList();

                String name = findValueByLabel(items, "name");
                String email = findValueByLabel(items, "email");
                String phone = findValueByLabel(items, "mobile");
                if (phone == null) phone = findValueByLabel(items, "tel");
                String company = findValueByLabel(items, "company");
                String position = findValueByLabel(items, "position");

                CardScanResultResponse doneResult = new CardScanResultResponse(
                    jobId,
                    ScanStatus.DONE,
                    name,
                    email,
                    phone,
                    company,
                    position,
                    items,
                    LocalDateTime.now().toString()
                );
                scanResults.put(jobId, doneResult);
            } else {
                 handleFailure(jobId);
            }
        } catch (Exception e) {
            e.printStackTrace(); // 로깅 필요
            handleFailure(jobId);
        }
    }

    private void handleFailure(String jobId) {
         CardScanResultResponse failedResult = new CardScanResultResponse(
            jobId, 
            ScanStatus.FAILED, 
            null, null, null, null, null, 
            List.of(), 
            LocalDateTime.now().toString()
        );
        scanResults.put(jobId, failedResult);
    }
    
    private String findValueByLabel(List<CardScanResultResponse.ScanItem> items, String label) {
        return items.stream()
            .filter(i -> label != null && label.equals(i.label()))
            .findFirst()
            .map(CardScanResultResponse.ScanItem::text)
            .orElse(null);
    }
}
