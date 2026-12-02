package com.togway.service;

import com.togway.dto.ProductVariantDto;
import com.togway.dto.StockAdjustmentDto;
import com.togway.entity.InventoryTransaction;
import com.togway.entity.ProductVariant;
import com.togway.repository.InventoryTransactionRepository;
import com.togway.repository.ProductVariantRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class InventoryService {

    private final ProductVariantRepository productVariantRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;

    public InventoryService(ProductVariantRepository productVariantRepository,
                            InventoryTransactionRepository inventoryTransactionRepository) {
        this.productVariantRepository = productVariantRepository;
        this.inventoryTransactionRepository = inventoryTransactionRepository;
    }

    /**
     * Admin Stock-In Workflow:
     * Increases stock for a variant atomically and logs the transaction.
     */
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public ProductVariantDto processStockIn(StockAdjustmentDto dto, String adminUsername) {
        if (dto.getQuantity() <= 0) {
            throw new IllegalArgumentException("Stock-in quantity must be greater than zero.");
        }

        ProductVariant variant = productVariantRepository.findByIdForUpdate(dto.getVariantId())
                .orElseThrow(() -> new IllegalArgumentException("Variant not found with ID: " + dto.getVariantId()));

        int previousStock = variant.getStockQuantity();
        int newStock = previousStock + dto.getQuantity();

        variant.setStockQuantity(newStock);
        productVariantRepository.save(variant);

        InventoryTransaction transaction = new InventoryTransaction(
                variant,
                InventoryTransaction.Type.STOCK_IN,
                dto.getQuantity(),
                previousStock,
                newStock,
                dto.getReason(),
                dto.getReferenceId(),
                adminUsername != null ? adminUsername : "admin"
        );
        inventoryTransactionRepository.save(transaction);

        return toVariantDto(variant);
    }

    /**
     * Admin Stock-Out Workflow:
     * Validates available stock, rejects if insufficient (never negative),
     * decreases stock atomically, and logs the transaction.
     */
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public ProductVariantDto processStockOut(StockAdjustmentDto dto, String adminUsername) {
        if (dto.getQuantity() <= 0) {
            throw new IllegalArgumentException("Stock-out quantity must be greater than zero.");
        }

        ProductVariant variant = productVariantRepository.findByIdForUpdate(dto.getVariantId())
                .orElseThrow(() -> new IllegalArgumentException("Variant not found with ID: " + dto.getVariantId()));

        int previousStock = variant.getStockQuantity();

        if (dto.getQuantity() > previousStock) {
            throw new IllegalStateException(String.format(
                    "Insufficient stock for variant %s (%s / %s). Available: %d, Requested removal: %d",
                    variant.getSku(), variant.getSize(), variant.getColor(), previousStock, dto.getQuantity()
            ));
        }

        int newStock = previousStock - dto.getQuantity();
        variant.setStockQuantity(newStock);
        productVariantRepository.save(variant);

        InventoryTransaction transaction = new InventoryTransaction(
                variant,
                InventoryTransaction.Type.STOCK_OUT,
                dto.getQuantity(),
                previousStock,
                newStock,
                dto.getReason(),
                dto.getReferenceId(),
                adminUsername != null ? adminUsername : "admin"
        );
        inventoryTransactionRepository.save(transaction);

        return toVariantDto(variant);
    }

    /**
     * Deducts stock when an order is confirmed by the admin.
     * Guaranteed atomic with pessimistic write lock.
     */
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public void deductStockForOrder(Long variantId, int quantity, String orderReference, String adminUsername) {
        ProductVariant variant = productVariantRepository.findByIdForUpdate(variantId)
                .orElseThrow(() -> new IllegalArgumentException("Variant not found with ID: " + variantId));

        int previousStock = variant.getStockQuantity();
        if (quantity > previousStock) {
            throw new IllegalStateException(String.format(
                    "Cannot confirm order %s: Insufficient stock for %s (%s / %s). Available: %d, Needed: %d",
                    orderReference, variant.getProduct().getName(), variant.getSize(), variant.getColor(), previousStock, quantity
            ));
        }

        int newStock = previousStock - quantity;
        variant.setStockQuantity(newStock);
        productVariantRepository.save(variant);

        InventoryTransaction transaction = new InventoryTransaction(
                variant,
                InventoryTransaction.Type.ORDER_DEDUCTION,
                quantity,
                previousStock,
                newStock,
                "Order Confirmation stock deduction",
                orderReference,
                adminUsername != null ? adminUsername : "admin"
        );
        inventoryTransactionRepository.save(transaction);
    }

    /**
     * Restores stock when a confirmed order is cancelled.
     * Guaranteed atomic and executed exactly once.
     */
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public void restoreStockForOrder(Long variantId, int quantity, String orderReference, String adminUsername) {
        ProductVariant variant = productVariantRepository.findByIdForUpdate(variantId)
                .orElseThrow(() -> new IllegalArgumentException("Variant not found with ID: " + variantId));

        int previousStock = variant.getStockQuantity();
        int newStock = previousStock + quantity;
        variant.setStockQuantity(newStock);
        productVariantRepository.save(variant);

        InventoryTransaction transaction = new InventoryTransaction(
                variant,
                InventoryTransaction.Type.ORDER_CANCELLED_RESTORE,
                quantity,
                previousStock,
                newStock,
                "Restored stock from cancelled order",
                orderReference,
                adminUsername != null ? adminUsername : "admin"
        );
        inventoryTransactionRepository.save(transaction);
    }

    public Page<InventoryTransaction> getTransactionHistory(InventoryTransaction.Type type, Long variantId, Pageable pageable) {
        return inventoryTransactionRepository.searchTransactions(type, variantId, pageable);
    }

    public List<ProductVariantDto> getLowStockVariants() {
        return productVariantRepository.findLowStockVariants()
                .stream()
                .map(this::toVariantDto)
                .collect(Collectors.toList());
    }

    public List<ProductVariantDto> getOutOfStockVariants() {
        return productVariantRepository.findOutOfStockVariants()
                .stream()
                .map(this::toVariantDto)
                .collect(Collectors.toList());
    }

    public ProductVariantDto toVariantDto(ProductVariant variant) {
        ProductVariantDto dto = new ProductVariantDto();
        dto.setId(variant.getId());
        dto.setProductId(variant.getProduct() != null ? variant.getProduct().getId() : null);
        dto.setSize(variant.getSize());
        dto.setColor(variant.getColor());
        dto.setColorHex(variant.getColorHex());
        dto.setSku(variant.getSku());
        dto.setStockQuantity(variant.getStockQuantity());
        dto.setLowStockThreshold(variant.getLowStockThreshold());
        return dto;
    }
}
