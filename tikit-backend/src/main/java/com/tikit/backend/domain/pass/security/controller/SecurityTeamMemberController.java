package com.tikit.backend.domain.pass.security.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.pass.security.dto.*;
import com.tikit.backend.domain.pass.security.service.SecurityTeamMemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@Tag(name = "SecurityTeam", description = "보안팀 멤버 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/security/teams/members")
public class SecurityTeamMemberController {

    private final SecurityTeamMemberService securityTeamMemberService;

    @Operation(
            summary = "보안팀 멤버 등록",
            description = "기기 소유자가 보안팀 멤버를 등록한다.",
            operationId = "SECURITY-TEAM-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = SecurityTeamMemberResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"memberUserId\":2001,\"active\":true,\"createdAt\":\"2026-02-02T10:00:00\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = {
                                    @ExampleObject(
                                            name = "required",
                                            value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"memberUserId\",\"reason\":\"required\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "self_not_allowed",
                                            value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"memberUserId\",\"reason\":\"self_not_allowed\"}]}"
                                    )
                            }
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "unauthorized",
                                    value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = {
                                    @ExampleObject(
                                            name = "owner_not_found",
                                            value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"ownerUserId\",\"reason\":\"not_found\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "member_not_found",
                                            value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"memberUserId\",\"reason\":\"not_found\"}]}"
                                            )
                            }
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "이미 멤버",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "already_member",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"memberUserId\",\"reason\":\"already_member\"}]}"
                            )
                    )
            )
        })
        @PostMapping
        public ApiResponse<SecurityTeamMemberResponse> addMember(
                @AuthenticationPrincipal Jwt jwt,
                @Valid @RequestBody SecurityTeamMemberCreateRequest req
        ) {
            long ownerUserId = parseUserId(jwt);
            return ApiResponse.ok(securityTeamMemberService.addMember(ownerUserId, req));
        }

        @Operation(
                summary = "보안팀 멤버 목록",
                description = "기기 소유자 기준 활성 보안팀 멤버를 조회한다.",
                operationId = "SECURITY-TEAM-02",
                security = { @SecurityRequirement(name = "bearerAuth") }
        )
        @ApiResponses({
                @io.swagger.v3.oas.annotations.responses.ApiResponse(
                        responseCode = "200", description = "성공",
                        content = @Content(
                                schema = @Schema(implementation = SecurityTeamMemberListResponse.class),
                                examples = @ExampleObject(
                                        name = "success",
                                        value = "{\"items\":[{\"memberUserId\":2001,\"active\":true,\"createdAt\":\"2026-02- 02T10:00:00\"}]}"
                                )
                        )
                ),
                @io.swagger.v3.oas.annotations.responses.ApiResponse(
                        responseCode = "401", description = "인증 실패",
                        content = @Content(
                                schema = @Schema(implementation = ErrorResponse.class),
                                examples = @ExampleObject(
                                        name = "unauthorized",
                                        value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\"}"
                                )
                        )
                )
        })
        @GetMapping
        public ApiResponse<SecurityTeamMemberListResponse> listMembers(
                @AuthenticationPrincipal Jwt jwt
        ) {
            long ownerUserId = parseUserId(jwt);
            return ApiResponse.ok(securityTeamMemberService.listMembers(ownerUserId));
        }

        @Operation(
                summary = "보안팀 멤버 해제",
                description = "기기 소유자가 보안팀 멤버를 비활성화한다.",
                operationId = "SECURITY-TEAM-03",
                security = { @SecurityRequirement(name = "bearerAuth") }
        )
        @ApiResponses({
                @io.swagger.v3.oas.annotations.responses.ApiResponse(
                        responseCode = "200", description = "성공",
                        content = @Content(
                                schema = @Schema(implementation = SecurityTeamMemberDeleteResponse.class),
                                examples = @ExampleObject(
                                        name = "success",
                                        value = "{\"result\":\"OK\"}"
                                )
                        )
                ),
                @io.swagger.v3.oas.annotations.responses.ApiResponse(
                        responseCode = "401", description = "인증 실패",
                        content = @Content(
                                schema = @Schema(implementation = ErrorResponse.class),
                                examples = @ExampleObject(
                                        name = "unauthorized",
                                        value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\"}"
                                )
                        )
                ),
                @io.swagger.v3.oas.annotations.responses.ApiResponse(
                        responseCode = "404", description = "대상 없음",
                        content = @Content(
                                schema = @Schema(implementation = ErrorResponse.class),
                                examples = @ExampleObject(
                                        name = "not_found",
                                        value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"memberUserId\",\"reason\":\"not_found\"}]}"
                                )
                        )
                )
        })
        @DeleteMapping("/{memberUserId}")
        public ApiResponse<SecurityTeamMemberDeleteResponse> removeMember(
                @AuthenticationPrincipal Jwt jwt,
                @PathVariable long memberUserId
        ) {
            long ownerUserId = parseUserId(jwt);
            securityTeamMemberService.removeMember(ownerUserId, memberUserId);
            return ApiResponse.ok(new SecurityTeamMemberDeleteResponse("OK"));
        }


        /* 내부 사용 메서드 */
        private long parseUserId(Jwt jwt) {
            if (jwt == null || jwt.getSubject() == null) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
            }
            try {
                return Long.parseLong(jwt.getSubject());
            } catch (NumberFormatException e) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
            }
        }
}