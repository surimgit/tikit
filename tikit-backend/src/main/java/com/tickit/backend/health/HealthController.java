package com.tickit.backend.health;

import com.tickit.backend.common.api.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 헬스체크(Health Check) 컨트롤러.
 *
 * <p>서버의 기본 동작 여부를 확인하기 위한 엔드포인트다.</p>
 *
 * <h2>용도</h2>
 * <ul>
 *   <li>로드밸런서 / 모니터링 시스템의 상태 체크</li>
 *   <li>배포 후 서버 기동 여부 확인</li>
 * </ul>
 *
 * <h2>보안</h2>
 * <p>본 API는 인증이 필요 없는 공개 엔드포인트이며,
 * {@code SecurityConfig}에서 {@code permitAll}로 허용된다.</p>
 *
 * <h2>응답 특징</h2>
 * <ul>
 *   <li>항상 {@link ApiResponse} 공통 포맷을 따른다.</li>
 * </ul>
 */
@RestController
@RequestMapping("api/v1/health")
@RequiredArgsConstructor
public class HealthController {

    /**
     * 애플리케이션 버전.
     *
     * <p>{@code application.properties}의 {@code app.version} 값을 사용한다.</p>
     */
    @Value("${app.version:1.0.0}")
    private String appVersion;

    /**
     * 헬스체크 API.
     *
     * <p>서버가 정상 기동 중일 경우 {@code status=UP}을 반환한다.</p>
     *
     * @return 헬스 상태 응답
     */
    @GetMapping
    public ApiResponse<HealthData> health() {
        var data = new HealthData("UP", appVersion);

        return ApiResponse.ok(data);
    }

    /**
     * 헬스체크 응답 데이터.
     *
     * @param status 서버 상태 (UP)
     * @param version 애플리케이션 버전
     */
    public record HealthData(String status, String version) {}
}
