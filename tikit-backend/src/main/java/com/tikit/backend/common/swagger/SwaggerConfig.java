package com.tikit.backend.common.swagger;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.security.SecurityScheme;

/**
 * Swagger(OpenAPI) 보안 설정.
 *
 * <p>Swagger UI에서 JWT(Bearer Token) 인증을 사용할 수 있도록
 * 전역 Security Scheme을 등록한다.</p>
 *
 * <h2>설정 효과</h2>
 * <ul>
 *   <li>Swagger UI 상단에 <b>Authorize</b> 버튼이 표시된다.</li>
 *   <li>JWT access token을 한 번 입력하면,
 *       이후 모든 API 요청에 {@code Authorization: Bearer &lt;token&gt;}
 *       헤더가 자동으로 포함된다.</li>
 * </ul>
 *
 * <h2>적용 범위</h2>
 * <p>본 설정은 OpenAPI 문서 전체에 적용되며,
 * 개별 컨트롤러나 엔드포인트에서 별도로 security를 지정하지 않아도
 * 기본적으로 Bearer 인증이 필요하다고 표시된다.</p>
 *
 * <h2>주의 사항</h2>
 * <ul>
 *   <li>실제 접근 제어는 {@code SecurityConfig}가 담당하며,
 *       이 설정은 문서(Swagger UI) 상의 인증 편의 기능일 뿐이다.</li>
 *   <li>permitAll 엔드포인트(로그인, 헬스체크 등)는
 *       토큰 없이도 호출 가능하다.</li>
 * </ul>
 */
@Configuration
public class SwaggerConfig {

    /**
     * OpenAPI Bean 등록.
     *
     * <p>HTTP Bearer 방식의 JWT 인증 스키마를 정의하고,
     * 전역 SecurityRequirement로 추가한다.</p>
     *
     * @return OpenAPI 설정 객체
     */
    @Bean
    OpenAPI openAPI() {
        String schemeName = "bearerAuth";
        io.swagger.v3.oas.models.security.SecurityRequirement securityRequirement = new io.swagger.v3.oas.models.security.SecurityRequirement().addList(schemeName);

        return new OpenAPI()
                .components(
                        new Components().addSecuritySchemes(
                                schemeName,
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                        )
                )
                .addSecurityItem(securityRequirement)
                .addServersItem(new io.swagger.v3.oas.models.servers.Server()
                        .url("https://i14e103.p.ssafy.io:8443")
                        .description("Tikit Dev Server (HTTPS 8443)"))
                .addServersItem(new io.swagger.v3.oas.models.servers.Server()
                        .url("https://i14e103.p.ssafy.io")
                        .description("Tikit Prod Server (HTTPS 443)"))
                .addServersItem(new io.swagger.v3.oas.models.servers.Server()
                        .url("http://localhost:8080")
                        .description("Local Server"));
    }
}