package com.tikit.backend.common.api; // 패키지명 수정 필수

import java.util.Collections;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.tikit.backend.common.s3.S3Service;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/images") // 이 주소로 요청을 보냅니다
@RequiredArgsConstructor
public class ImageController {

    private final S3Service s3Service;

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> upload(@RequestPart("file") MultipartFile file) {
        try {
            // 서비스에게 일 시키기
            String imageUrl = s3Service.uploadImage(file);
            
            // 결과(이미지 주소)를 JSON으로 포장해서 응답
            return ResponseEntity.ok(Collections.singletonMap("url", imageUrl));
        } catch (Exception e) {
            e.printStackTrace(); // 에러 로그 출력
            return ResponseEntity.internalServerError().build();
        }
    }
}