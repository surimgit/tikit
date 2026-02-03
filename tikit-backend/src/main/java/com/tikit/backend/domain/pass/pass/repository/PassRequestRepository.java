package com.tikit.backend.domain.pass.pass.repository;

import com.tikit.backend.domain.pass.pass.entity.PassRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PassRequestRepository extends JpaRepository<PassRequest, Long> {
}
