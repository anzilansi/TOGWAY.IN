package com.togway.repository;

import com.togway.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderReference(String orderReference);

    List<Order> findTop10ByOrderByCreatedAtDesc();

    long countByOrderStatus(Order.Status status);

    @Query("SELECT COUNT(DISTINCT o.customerPhone) FROM Order o WHERE o.customerPhone IS NOT NULL AND o.customerPhone <> ''")
    long countDistinctCustomers();

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.orderStatus <> com.togway.entity.Order.Status.CANCELLED")
    BigDecimal sumTotalRevenue();

    @Query("SELECT o FROM Order o WHERE " +
           "(:status IS NULL OR o.orderStatus = :status) " +
           "AND (:query IS NULL OR LOWER(o.orderReference) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "     OR LOWER(o.customerName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "     OR LOWER(o.customerPhone) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Order> searchOrders(
            @Param("status") Order.Status status,
            @Param("query") String query,
            Pageable pageable
    );
}
