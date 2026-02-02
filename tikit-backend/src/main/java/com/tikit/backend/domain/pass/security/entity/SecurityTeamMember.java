package com.tikit.backend.domain.pass.security.entity;

import com.tikit.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * 기기 소유자별 보안팀 매핑 엔티티
 * */
@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(
        name = "security_team_members",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_security_team_unique",
                        columnNames = {"owner_user_id","user_id"}
                )
        }
)
@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
@AllArgsConstructor(access = lombok.AccessLevel.PRIVATE)
@Builder
@Schema(name = "SecurityTeamMember", description = "보안팀 멤버 매핑")
public class SecurityTeamMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    @Schema(description = "매핑 ID", example = "4001")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_user_id", nullable = false)
    @Schema(description = "담당 기기 소유자")
    private User ownerUser;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    @Schema(description = "보안팀 멤버")
    private User user;

    @Column(name = "active")
    @Schema(description = "활성 여부", example = "true")
    private Boolean active;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    @Schema(description = "등록 시각", example = "2026-01-31T12:00:00")
    private LocalDateTime createdAt;

    /**
     * 활성 상태 변경.
     */
    public void changeActive(boolean active) {
        this.active = active;
    }
}
