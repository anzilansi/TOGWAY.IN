package com.togway.controller;

import com.togway.dto.ProductVariantDto;
import com.togway.dto.StockAdjustmentDto;
import com.togway.entity.InventoryTransaction;
import com.togway.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/inventory")
@PreAuthorize("hasRole('ADMIN')")
public class AdminInventoryController {

    private final InventoryService inventoryService;

    public AdminInventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @PostMapping("/stock-in")
    public ResponseEntity<ProductVariantDto> stockIn(
            @Valid @RequestBody StockAdjustmentDto dto,
            Authentication authentication
    ) {
        String adminUser = authentication != null ? authentication.getName() : "admin";
        ProductVariantDto updated = inventoryService.processStockIn(dto, adminUser);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/stock-out")
    public ResponseEntity<ProductVariantDto> stockOut(
            @Valid @RequestBody StockAdjustmentDto dto,
            Authentication authentication
    ) {
        String adminUser = authentication != null ? authentication.getName() : "admin";
        ProductVariantDto updated = inventoryService.processStockOut(dto, adminUser);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/transactions")
    public ResponseEntity<Page<InventoryTransaction>> getTransactions(
            @RequestParam(required = false) InventoryTransaction.Type type,
            @RequestParam(required = false) Long variantId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(inventoryService.getTransactionHistory(type, variantId, pageable));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<ProductVariantDto>> getLowStockVariants() {
        return ResponseEntity.ok(inventoryService.getLowStockVariants());
    }

    @GetMapping("/out-of-stock")
    public ResponseEntity<List<ProductVariantDto>> getOutOfStockVariants() {
        return ResponseEntity.ok(inventoryService.getOutOfStockVariants());
    }
}
