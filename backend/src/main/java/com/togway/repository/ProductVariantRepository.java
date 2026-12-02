package com.togway.repository;

import com.togway.entity.ProductVariant;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    List<ProductVariant> findByProductId(Long productId);

    Optional<ProductVariant> findBySku(String sku);

    Optional<ProductVariant> findByProductIdAndSizeAndColor(Long productId, String size, String color);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT pv FROM ProductVariant pv WHERE pv.id = :id")
    Optional<ProductVariant> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT COALESCE(SUM(pv.stockQuantity), 0) FROM ProductVariant pv")
    long sumTotalStock();

    @Query("SELECT pv FROM ProductVariant pv WHERE pv.stockQuantity > 0 AND pv.stockQuantity <= pv.lowStockThreshold")
    List<ProductVariant> findLowStockVariants();

    @Query("SELECT pv FROM ProductVariant pv WHERE pv.stockQuantity <= 0")
    List<ProductVariant> findOutOfStockVariants();

    @Query("SELECT COUNT(pv) FROM ProductVariant pv WHERE pv.stockQuantity > 0 AND pv.stockQuantity <= pv.lowStockThreshold")
    long countLowStockVariants();

    @Query("SELECT COUNT(pv) FROM ProductVariant pv WHERE pv.stockQuantity <= 0")
    long countOutOfStockVariants();
}
