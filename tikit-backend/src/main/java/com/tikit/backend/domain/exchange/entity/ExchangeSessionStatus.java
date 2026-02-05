package com.tikit.backend.domain.exchange.entity;

/**
 * 교환 세션 상태
 * */
public enum ExchangeSessionStatus {
    PENDING,
    CONFIRMED,
    EXPIRED,
    CANCELLED
}