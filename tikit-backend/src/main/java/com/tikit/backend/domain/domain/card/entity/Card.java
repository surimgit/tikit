package com.tikit.backend.domain.domain.card.entity;


import com.tikit.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * 명함 엔티티.
 *
 * <p>소유자(User) 1명당 여러 장의 명함을 가질 수 있다.</p>
 * <p>대표 명함 여부는 user.mainCardId로 관리하므로 카드 자체에는 is_default가 없다.</p>
 */
@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(name = "cards",
        indexes = {
            @Index(name = "idx_cards_user_id", columnList = "user_id"),
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Schema(name = "Card",description = "명함 엔티티")
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_id")
    @Schema(description = "명함 고유 ID", example = "1001")
    private Long cardId;

    @ManyToOne(fetch = FetchType.LAZY,optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    @Schema(description = "명함 소유자")
    private User owner;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_type",length = 20)
    @Schema(description = "명함 타입",example = "GENERAL")
    private CardType cardType;

    @Column(name = "nickname", length = 50)
    @Schema(description = "명함 표시 닉네임", example = "엄준식")
    private String nickname;

    @Column(name = "card_email", length = 100)
    @Schema(description = "명함용 이메일", example = "ummm@domain.com")
    private String cardEmail;

    @Column(name = "person_phone", length = 20)
    @Schema(description = "개인 연락처", example = "01012345678")
    private String personPhone;

    @Column(name = "company_phone", length = 20)
    @Schema(description = "회사 연락처", example = "051-123-4567")
    private String companyPhone;

    @Column(name = "fax_num", length = 20)
    @Schema(description = "FAX 번호", example = "051-999-8888")
    private String faxNum;

    @Column(name = "position", length = 50)
    @Schema(description = "직책", example = "사 장")
    private String position;

    @Column(name = "organization", length = 100)
    @Schema(description = "소속", example = "공익 에이전트")
    private String organization;

    @Column(name = "address", length = 100)
    @Schema(description = "주소", example = "부산 해운대구 센텀로 123")
    private String address;

    @Column(name = "web_url", length = 100)
    @Schema(description = "웹 주소", example = "https://tikit.example.com")
    private String webUrl;

    @Column(name = "introduction", columnDefinition = "TEXT")
    @Schema(description = "자기소개", example = "안녕하수꽝! 세계를 지키는 용사입니다.")
    private String introduction;

    @Column(name = "profile_image_url", length = 255)
    @Schema(description = "프로필 이미지 URL", example = "https://.../profile.png")
    private String profileImageUrl;

    @Column(name = "design_template")
    @Schema(description = "디자인 템플릿 ID", example = "1")
    private Integer designTemplate;

    @Column(name = "is_public")
    @Schema(description = "검색 노출 여부", example = "true")
    private Boolean isPublic;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    @Schema(description = "생성 시각",example = "2026-01-17T10:12:11")
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    @Schema(description = "수정 시각(내부용)", example = "2026-01-17T10:12:11")
    private LocalDateTime updatedAt;

    /**
     * 닉네임 변경
     * */
    public void changeNickname(String nickname){
        this.nickname = nickname;
    }
    /**
     * 이메일 변경
     * */
    public void changeCardEmail(String cardEmail){
        this.cardEmail = cardEmail;
    }
    /**
     * 카드 타입 변경
     * */
    public void changeCardType(CardType cardType){
        this.cardType = cardType;
    }
    /**
     * 개인 휴대폰번호 변경
     * */
    public void changePersonPhone(String personPhone){
        this.personPhone = personPhone;
    }

    /**
     * 회사 휴대폰번호 변경
     * */
    public void changeCompanyPhone(String companyPhone){
        this.companyPhone = companyPhone;
    }

    /**
     * 팩스번호 변경
     * */
    public void changeFaxNum(String faxNum){
        this.faxNum = faxNum;
    }
    /**
     * 직책 변경
     * */
    public void changePosition(String position){
        this.position = position;
    }

    /**
     * 소속 변경
     * */
    public void changeOrganization(String organization){
        this.organization = organization;
    }

    /**
     * 주소 변경
     * */
    public void changeAddress(String address){
        this.address = address;
    }

    /**
     * 웹주소 변경
     * */
    public void changeWebUrl(String webUrl){
        this.webUrl = webUrl;
    }

    /**
     * 자기소개 변경
     * */
    public void changeIntroduction(String introduction){
        this.introduction = introduction;
    }

    /**
     * 프로필 이미지 변경
     * */
    public void changeProfileImageUrl(String profileImageUrl){
        this.profileImageUrl = profileImageUrl;
    }

    /**
     * 디자인 템플릿 변경
     * */
    public void changeDesignTemplate(Integer designTemplate){
        this.designTemplate = designTemplate;
    }

    /**
     * 검색 노출 여부 변경
     * */
    public void changePublic(Boolean isPublic){
        this.isPublic = isPublic;
    }
}
