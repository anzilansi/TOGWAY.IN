package com.togway.controller;

import com.togway.dto.OrderStatusUpdateDto;
import com.togway.entity.Order;
import com.togway.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<Page<Order>> getOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size
    ) {
        Order.Status statusEnum = null;
        if (status != null && !status.isBlank() && !status.equalsIgnoreCase("ALL")) {
            try {
                statusEnum = Order.Status.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException ignored) {}
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(orderService.getOrders(statusEnum, query, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<Order> confirmOrder(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String adminUser = authentication != null ? authentication.getName() : "admin";
        Order confirmed = orderService.confirmOrder(id, adminUser);
        return ResponseEntity.ok(confirmed);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusUpdateDto dto,
            Authentication authentication
    ) {
        String adminUser = authentication != null ? authentication.getName() : "admin";
        Order updated = orderService.updateOrderStatus(id, dto, adminUser);
        return ResponseEntity.ok(updated);
    }
}
