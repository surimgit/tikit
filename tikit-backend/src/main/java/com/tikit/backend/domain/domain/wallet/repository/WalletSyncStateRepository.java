package com.tikit.backend.domain.domain.wallet.repository;

import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.wallet.entity.WalletSyncState;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WalletSyncStateRepository extends JpaRepository<WalletSyncState, Long> {
    Long owner(User owner);
}
