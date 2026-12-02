package com.togway.repository;

import com.togway.entity.InventoryTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {

    Page<InventoryTransaction> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<InventoryTransaction> findTop10ByOrderByCreatedAtDesc();

    List<InventoryTransaction> findByVariantIdOrderByCreatedAtDesc(Long variantId);

    @Query("SELECT it FROM InventoryTransaction it WHERE " +
           "(:type IS NULL OR it.transactionType = :type) " +
           "AND (:variantId IS NULL OR it.variant.id = :variantId) " +
           "ORDER BY it.createdAt DESC")
    Page<InventoryTransaction> searchTransactions(
            @Param("type") InventoryTransaction.Type type,
            @Param("variantId") Long variantId,
            Pageable pageable
    );
}
