package com.tikit.backend.domain.domain.user.repository;

import com.tikit.backend.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * User Repository.
 */
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * 로그인 ID로 사용자 조회.
     *
     * <p>로그인 시 인증을 위해 사용된다.</p>
     *
     * @param loginId 로그인 ID
     * @return 사용자 엔티티(Optional)
     */
    Optional<User> findByLoginId(String loginId);

    /**
     * 로그인 ID 존재 여부 확인.
     *
     * <p>회원가입 시 중복 검증 용도로 사용된다.</p>
     *
     * @param loginId 로그인 ID
     * @return 존재 여부
     */
    boolean existsByLoginId(String loginId);

    /**
     * 이메일 존재 여부 확인
     *
     * <p>회원가입 시 중복 검증 용도로 사용된다.</p>
     *
     * @param email 로그인 ID
     * @return 존재 여부
     * */
    boolean existsByEmail(String email);

    /**
     * 휴대폰 번호 존재 여부 확인.
     *
     * <p>회원가입 시 중복 검증 용도로 사용된다.</p>
     *
     * @param phoneNumber 로그인 ID
     * @return 존재 여부
     */
    boolean existsByPhoneNumber(String phoneNumber);

    Optional<User> findByNameAndPhoneNumber(String name, String phoneNumber);
    Optional<User> findByEmailAndNameAndPhoneNumber(String email, String name, String phoneNumber);

}
