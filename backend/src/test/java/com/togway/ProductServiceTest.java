package com.togway;

import com.togway.dto.ProductDto;
import com.togway.dto.ProductVariantDto;
import com.togway.service.ProductService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class ProductServiceTest {

    @Autowired
    private ProductService productService;

    @Test
    @DisplayName("Admin Product CRUD: create, read, update, and soft delete product")
    void testProductCrud() {
        String uid = UUID.randomUUID().toString().substring(0, 6);
        ProductDto dto = new ProductDto();
        dto.setName("Utility Cargo Pant " + uid);
        dto.setSku("TGW-CARGO-" + uid);
        dto.setDescription("High durability technical fabric cargo pant.");
        dto.setRegularPrice(new BigDecimal("2199.00"));
        dto.setSalePrice(new BigDecimal("1899.00"));
        dto.setIsFeatured(true);
        dto.setIsNewArrival(true);
        dto.setIsActive(true);

        ProductVariantDto variant = new ProductVariantDto();
        variant.setSize("32");
        variant.setColor("Olive Drab");
        variant.setColorHex("#556B2F");
        variant.setStockQuantity(15);
        variant.setLowStockThreshold(4);
        dto.setVariants(List.of(variant));

        // 1. Create
        ProductDto created = productService.createProduct(dto);
        assertNotNull(created.getId());
        assertEquals("Utility Cargo Pant " + uid, created.getName());
        assertEquals(1, created.getVariants().size());
        assertEquals(15, created.getTotalStock());

        // 2. Read
        ProductDto fetched = productService.getProductById(created.getId());
        assertEquals(created.getId(), fetched.getId());
        assertEquals(new BigDecimal("2199.00"), fetched.getRegularPrice());

        // 3. Update
        fetched.setName("Updated Cargo Pant " + uid);
        fetched.setSalePrice(new BigDecimal("1699.00"));
        ProductDto updated = productService.updateProduct(created.getId(), fetched);
        assertEquals("Updated Cargo Pant " + uid, updated.getName());
        assertEquals(new BigDecimal("1699.00"), updated.getSalePrice());

        // 4. Query in Admin
        Page<ProductDto> adminPage = productService.getAdminProducts("Cargo", null, null, PageRequest.of(0, 10));
        assertTrue(adminPage.getContent().stream().anyMatch(p -> p.getId().equals(created.getId())));

        // 5. Delete
        productService.deleteProduct(created.getId());
        assertThrows(IllegalArgumentException.class, () -> {
            productService.getProductById(created.getId());
        });
    }
}
