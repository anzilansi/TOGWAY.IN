package com.togway;

import com.togway.dto.DiscountDto;
import com.togway.entity.Discount;
import com.togway.service.DiscountService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class DiscountServiceTest {

    @Autowired
    private DiscountService discountService;

    @Test
    @DisplayName("Should create, validate, and apply percentage discount correctly")
    void testPercentageDiscount() {
        String code = "TEST" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        DiscountDto dto = new DiscountDto();
        dto.setCode(code);
        dto.setDescription("Test 10% off");
        dto.setDiscountType(Discount.Type.PERCENTAGE);
        dto.setDiscountValue(new BigDecimal("10.00"));
        dto.setMinimumPurchase(new BigDecimal("1000.00"));
        dto.setMaxDiscountAmount(new BigDecimal("200.00"));
        dto.setExpiresAt(LocalDateTime.now().plusDays(10));
        dto.setIsActive(true);

        DiscountDto created = discountService.createDiscount(dto);
        assertNotNull(created.getId());
        assertEquals(code, created.getCode());

        // Validate below minimum purchase
        Map<String, Object> invalidRes = discountService.validateAndApply(code, new BigDecimal("800.00"));
        assertFalse((Boolean) invalidRes.get("valid"));

        // Validate above minimum purchase
        Map<String, Object> validRes = discountService.validateAndApply(code, new BigDecimal("1500.00"));
        assertTrue((Boolean) validRes.get("valid"));
        assertEquals(new BigDecimal("150.00"), validRes.get("discountAmount"));
        assertEquals(new BigDecimal("1350.00"), validRes.get("finalTotal"));
    }

    @Test
    @DisplayName("Should create and apply fixed discount correctly")
    void testFixedDiscount() {
        String code = "FLAT" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        DiscountDto dto = new DiscountDto();
        dto.setCode(code);
        dto.setDescription("Flat ₹250 off");
        dto.setDiscountType(Discount.Type.FIXED);
        dto.setDiscountValue(new BigDecimal("250.00"));
        dto.setMinimumPurchase(new BigDecimal("1000.00"));
        dto.setIsActive(true);

        discountService.createDiscount(dto);

        Map<String, Object> validRes = discountService.validateAndApply(code, new BigDecimal("2000.00"));
        assertTrue((Boolean) validRes.get("valid"));
        assertEquals(new BigDecimal("250.00"), validRes.get("discountAmount"));
        assertEquals(new BigDecimal("1750.00"), validRes.get("finalTotal"));
    }
}

