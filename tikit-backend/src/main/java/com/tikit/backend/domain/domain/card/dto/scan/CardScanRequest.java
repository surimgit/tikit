package com.tikit.backend.domain.domain.card.dto.scan;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.multipart.MultipartFile;

@Schema(name = "CardScanRequest", description = "명함 스캔 요청(이미지 업로드)")
public class CardScanRequest {

    @NotNull
    @Schema(description = "명함 이미지 파일", type = "string", format = "binary", requiredMode =
            Schema.RequiredMode.REQUIRED)
    private MultipartFile image;

    public MultipartFile getImage() {
        return image;
    }

    public void setImage(MultipartFile image) {
        this.image = image;
    }
}
