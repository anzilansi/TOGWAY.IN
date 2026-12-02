package com.togway.service;

import com.togway.dto.DiscountDto;
import com.togway.entity.Discount;
import com.togway.repository.DiscountRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DiscountService {

    private final DiscountRepository discountRepository;

    public DiscountService(DiscountRepository discountRepository) {
        this.discountRepository = discountRepository;
    }

    public List<DiscountDto> getAllDiscounts() {
        return discountRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<DiscountDto> getActiveDiscounts() {
        LocalDateTime now = LocalDateTime.now();
        return discountRepository.findByIsActiveTrueOrderByCreatedAtDesc()
                .stream()
                .filter(d -> d.getExpiresAt() == null || d.getExpiresAt().isAfter(now))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public DiscountDto getDiscountById(Long id) {
        Discount discount = discountRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Discount not found with ID: " + id));
        return toDto(discount);
    }

    @Transactional
    public DiscountDto createDiscount(DiscountDto dto) {
        String cleanCode = dto.getCode().trim().toUpperCase();
        if (discountRepository.existsByCodeIgnoreCase(cleanCode)) {
            throw new IllegalArgumentException("Discount code already exists: " + cleanCode);
        }

        Discount d = new Discount();
        d.setCode(cleanCode);
        d.setDescription(dto.getDescription());
        d.setDiscountType(dto.getDiscountType() != null ? dto.getDiscountType() : Discount.Type.PERCENTAGE);
        d.setDiscountValue(dto.getDiscountValue());
        d.setMinimumPurchase(dto.getMinimumPurchase() != null ? dto.getMinimumPurchase() : BigDecimal.ZERO);
        d.setMaxDiscountAmount(dto.getMaxDiscountAmount());
        d.setExpiresAt(dto.getExpiresAt());
        d.setUsageLimit(dto.getUsageLimit());
        d.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);

        Discount saved = discountRepository.save(d);
        return toDto(saved);
    }

    @Transactional
    public DiscountDto updateDiscount(Long id, DiscountDto dto) {
        Discount d = discountRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Discount not found with ID: " + id));

        String cleanCode = dto.getCode().trim().toUpperCase();
        if (!d.getCode().equalsIgnoreCase(cleanCode) && discountRepository.existsByCodeIgnoreCase(cleanCode)) {
            throw new IllegalArgumentException("Discount code already exists: " + cleanCode);
        }

        d.setCode(cleanCode);
        d.setDescription(dto.getDescription());
        d.setDiscountType(dto.getDiscountType());
        d.setDiscountValue(dto.getDiscountValue());
        d.setMinimumPurchase(dto.getMinimumPurchase() != null ? dto.getMinimumPurchase() : BigDecimal.ZERO);
        d.setMaxDiscountAmount(dto.getMaxDiscountAmount());
        d.setExpiresAt(dto.getExpiresAt());
        d.setUsageLimit(dto.getUsageLimit());
        if (dto.getIsActive() != null) {
            d.setIsActive(dto.getIsActive());
        }

        Discount updated = discountRepository.save(d);
        return toDto(updated);
    }

    @Transactional
    public void deleteDiscount(Long id) {
        if (!discountRepository.existsById(id)) {
            throw new IllegalArgumentException("Discount not found with ID: " + id);
        }
        discountRepository.deleteById(id);
    }

    @Transactional
    public DiscountDto toggleActive(Long id) {
        Discount d = discountRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Discount not found with ID: " + id));
        d.setIsActive(!d.getIsActive());
        return toDto(discountRepository.save(d));
    }

    public Map<String, Object> validateAndApply(String rawCode, BigDecimal subtotal) {
        Map<String, Object> result = new HashMap<>();
        if (rawCode == null || rawCode.trim().isEmpty()) {
            result.put("valid", false);
            result.put("message", "Please enter a coupon code");
            return result;
        }

        String code = rawCode.trim().toUpperCase();
        Discount d = discountRepository.findByCodeIgnoreCase(code).orElse(null);

        if (d == null || !d.getIsActive()) {
            result.put("valid", false);
            result.put("message", "Coupon code is invalid or inactive");
            return result;
        }

        if (d.getExpiresAt() != null && d.getExpiresAt().isBefore(LocalDateTime.now())) {
            result.put("valid", false);
            result.put("message", "Coupon code has expired");
            return result;
        }

        if (d.getUsageLimit() != null && d.getUsageCount() >= d.getUsageLimit()) {
            result.put("valid", false);
            result.put("message", "Coupon code usage limit has been reached");
            return result;
        }

        if (d.getMinimumPurchase() != null && subtotal.compareTo(d.getMinimumPurchase()) < 0) {
            result.put("valid", false);
            result.put("message", "Minimum purchase of ₹" + d.getMinimumPurchase() + " required to apply this coupon");
            return result;
        }

        BigDecimal discountAmount = BigDecimal.ZERO;
        if (d.getDiscountType() == Discount.Type.PERCENTAGE) {
            discountAmount = subtotal.multiply(d.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (d.getMaxDiscountAmount() != null && discountAmount.compareTo(d.getMaxDiscountAmount()) > 0) {
                discountAmount = d.getMaxDiscountAmount();
            }
        } else {
            discountAmount = d.getDiscountValue();
        }

        if (discountAmount.compareTo(subtotal) > 0) {
            discountAmount = subtotal;
        }

        BigDecimal finalTotal = subtotal.subtract(discountAmount);

        result.put("valid", true);
        result.put("code", d.getCode());
        result.put("description", d.getDescription());
        result.put("discountType", d.getDiscountType().name());
        result.put("discountValue", d.getDiscountValue());
        result.put("discountAmount", discountAmount);
        result.put("finalTotal", finalTotal);
        result.put("message", "Coupon " + d.getCode() + " applied successfully! Saved ₹" + discountAmount);

        return result;
    }

    public DiscountDto toDto(Discount d) {
        DiscountDto dto = new DiscountDto();
        dto.setId(d.getId());
        dto.setCode(d.getCode());
        dto.setDescription(d.getDescription());
        dto.setDiscountType(d.getDiscountType());
        dto.setDiscountValue(d.getDiscountValue());
        dto.setMinimumPurchase(d.getMinimumPurchase());
        dto.setMaxDiscountAmount(d.getMaxDiscountAmount());
        dto.setExpiresAt(d.getExpiresAt());
        dto.setUsageLimit(d.getUsageLimit());
        dto.setUsageCount(d.getUsageCount());
        dto.setIsActive(d.getIsActive());
        dto.setCreatedAt(d.getCreatedAt());
        return dto;
    }
}

