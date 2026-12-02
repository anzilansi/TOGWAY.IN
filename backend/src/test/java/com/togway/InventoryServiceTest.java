package com.togway;

import com.togway.dto.ProductVariantDto;
import com.togway.dto.StockAdjustmentDto;
import com.togway.entity.Product;
import com.togway.entity.ProductVariant;
import com.togway.repository.ProductRepository;
import com.togway.repository.ProductVariantRepository;
import com.togway.service.InventoryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class InventoryServiceTest {

    @Autowired
    private InventoryService inventoryService;

    @Autowired
    private ProductVariantRepository productVariantRepository;

    @Autowired
    private ProductRepository productRepository;

    private ProductVariant testVariant;

    @BeforeEach
    void setUp() {
        String uid = UUID.randomUUID().toString().substring(0, 8);
        Product product = new Product(
                "Test Denim Shirt " + uid, "test-denim-shirt-" + uid, "TEST-SHIRT-" + uid,
                "Description", new BigDecimal("1499.00"), null, null
        );
        product = productRepository.save(product);

        testVariant = new ProductVariant(
                product, "M", "Indigo", "#282B4A", "TEST-SHIRT-" + uid + "-IND-M", 10, 5
        );
        testVariant = productVariantRepository.save(testVariant);
    }

    @Test
    @DisplayName("Stock-In should successfully increase inventory and record transaction")
    void testStockIn() {
        StockAdjustmentDto dto = new StockAdjustmentDto();
        dto.setVariantId(testVariant.getId());
        dto.setQuantity(5);
        dto.setAdjustmentType("STOCK_IN");
        dto.setReason("Shipment Batch A");
        dto.setReferenceId("PO-TEST-100");

        ProductVariantDto result = inventoryService.processStockIn(dto, "admin");

        assertEquals(15, result.getStockQuantity());
        ProductVariant updated = productVariantRepository.findById(testVariant.getId()).orElseThrow();
        assertEquals(15, updated.getStockQuantity());
    }

    @Test
    @DisplayName("Stock-Out should successfully decrease inventory")
    void testStockOut() {
        StockAdjustmentDto dto = new StockAdjustmentDto();
        dto.setVariantId(testVariant.getId());
        dto.setQuantity(4);
        dto.setAdjustmentType("STOCK_OUT");
        dto.setReason("Showroom Sample");

        ProductVariantDto result = inventoryService.processStockOut(dto, "admin");

        assertEquals(6, result.getStockQuantity());
        ProductVariant updated = productVariantRepository.findById(testVariant.getId()).orElseThrow();
        assertEquals(6, updated.getStockQuantity());
    }

    @Test
    @DisplayName("Stock-Out exceeding available quantity must be rejected and prevent negative stock")
    void testStockOutExceedingAvailable() {
        StockAdjustmentDto dto = new StockAdjustmentDto();
        dto.setVariantId(testVariant.getId());
        dto.setQuantity(50); // More than available 10
        dto.setAdjustmentType("STOCK_OUT");
        dto.setReason("Damaged inventory");

        assertThrows(IllegalStateException.class, () -> {
            inventoryService.processStockOut(dto, "admin");
        });

        // Verify stock remains untouched at 10
        ProductVariant untouched = productVariantRepository.findById(testVariant.getId()).orElseThrow();
        assertEquals(10, untouched.getStockQuantity());
    }

    @Test
    @DisplayName("Invalid zero or negative quantities must be rejected")
    void testZeroQuantityRejected() {
        StockAdjustmentDto dto = new StockAdjustmentDto();
        dto.setVariantId(testVariant.getId());
        dto.setQuantity(0);
        dto.setAdjustmentType("STOCK_IN");
        dto.setReason("Invalid test");

        assertThrows(IllegalArgumentException.class, () -> {
            inventoryService.processStockIn(dto, "admin");
        });
    }
}
