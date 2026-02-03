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

@Service
public class CardScanService {

    // 임시 메모리 저장소 (DB 연동 전 테스트용)
    private final Map<String, CardScanResultResponse> scanResults = new ConcurrentHashMap<>();

    public CardScanResponse requestScan(CardScanRequest request) {
        // 1. Job ID 생성
        String jobId = "job_" + UUID.randomUUID().toString().substring(0, 8);
        
        // 2. 가상의 OCR 처리 결과 생성 (Mock Data)
        // 실제로는 여기서 비동기 이벤트를 발생시켜야 함
        CardScanResultResponse mockResult = createMockResult(jobId, request.getFile());
        scanResults.put(jobId, mockResult);

        // CardScanResponse 레코드 필드에 맞춰서 null 값 채움 (PROCESSING 상태이므로 데이터 없음)
        return new CardScanResponse(
            jobId, 
            ScanStatus.PROCESSING, 
            null, // name
            null, // email
            null, // personPhone
            null, // companyPhone
            null, // faxNum
            null, // organization
            null, // position
            null, // address
            null, // webUrl
            LocalDateTime.now().toString()
        );
    }

    public CardScanResultResponse getScanResult(String jobId) {
        CardScanResultResponse result = scanResults.get(jobId);
        
        if (result == null) {
            // 결과가 없으면 PENDING 상태로 리턴하거나 404 예외 처리
            // 여기서는 편의상 없는 경우 처리 중으로 간주하거나 null 리턴
            // 실제 구현 시 예외 처리 필요
             return new CardScanResultResponse(
                jobId, 
                ScanStatus.PROCESSING, 
                null, null, null, null, null, 
                List.of(), 
                LocalDateTime.now().toString()
            );
        }
        
        // 상태를 DONE으로 변경하여 리턴 (Polling 시뮬레이션)
        if (result.status() == ScanStatus.PROCESSING) {
             CardScanResultResponse doneResult = new CardScanResultResponse(
                result.jobId(),
                ScanStatus.DONE,
                result.name(),
                result.email(),
                result.phoneNumber(),
                result.organization(),
                result.position(),
                result.items(),
                result.occurredAt()
            );
            scanResults.put(jobId, doneResult);
            return doneResult;
        }

        return result;
    }

    private CardScanResultResponse createMockResult(String jobId, MultipartFile file) {
        List<CardScanResultResponse.ScanItem> items = new ArrayList<>();
        
        // Mock Raw Data (좌표 정보 등이 있으면 좋겠지만 일단 텍스트 위주)
        items.add(new CardScanResultResponse.ScanItem("홍길동", "name", 0.98));
        items.add(new CardScanResultResponse.ScanItem("hong@tikit.com", "email", 0.95));
        items.add(new CardScanResultResponse.ScanItem("010-1234-5678", "phone", 0.99));
        items.add(new CardScanResultResponse.ScanItem("티킷 주식회사", "company", 0.88));
        items.add(new CardScanResultResponse.ScanItem("개발팀장", "position", 0.90));

        return new CardScanResultResponse(
            jobId,
            ScanStatus.PROCESSING, // 처음엔 처리 중 상태
            "홍길동",
            "hong@tikit.com",
            "010-1234-5678",
            "티킷 주식회사",
            "개발팀장",
            items,
            LocalDateTime.now().toString()
        );
    }
}
