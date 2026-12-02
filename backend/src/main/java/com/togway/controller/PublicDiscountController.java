package com.togway.controller;

import com.togway.dto.DiscountDto;
import com.togway.service.DiscountService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public/discounts")
public class PublicDiscountController {

    private final DiscountService discountService;

    public PublicDiscountController(DiscountService discountService) {
        this.discountService = discountService;
    }

    @GetMapping("/active")
    public ResponseEntity<List<DiscountDto>> getActiveDiscounts() {
        return ResponseEntity.ok(discountService.getActiveDiscounts());
    }

    @PostMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateDiscount(
            @RequestParam String code,
            @RequestParam BigDecimal amount
    ) {
        Map<String, Object> result = discountService.validateAndApply(code, amount);
        return ResponseEntity.ok(result);
    }
}

