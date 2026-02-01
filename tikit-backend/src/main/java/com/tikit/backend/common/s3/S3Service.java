package com.tikit.backend.common.s3; // 패키지명 수정 필수

import io.awspring.cloud.s3.S3Template;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class S3Service {

    private final S3Template s3Template;

    @Value("${spring.cloud.aws.s3.bucket}")
    private String bucket;

    @Value("${cdn.url}")
    private String cdnUrl;

    public String uploadImage(MultipartFile file) throws IOException {
        String originalFilename = file.getOriginalFilename();
        // 확장자 추출 (없으면 .jpg)
        String ext = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : ".jpg";

        // 파일명 중복 방지 (UUID 사용)
        String fileName = UUID.randomUUID().toString() + ext;

        // [핵심] S3에 업로드 (한 줄이면 끝납니다)
        s3Template.upload(bucket, fileName, file.getInputStream());

        // 리턴값: CloudFront 도메인 + 파일명 (예: https://dnmsu.../abc.jpg)
        return cdnUrl + "/" + fileName;
    }
}