package com.togway.controller;

import com.togway.dto.OrderCreateDto;
import com.togway.entity.Order;
import com.togway.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/orders")
public class PublicOrderController {

    private final OrderService orderService;

    public PublicOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<Order> createOrder(@Valid @RequestBody OrderCreateDto dto) {
        Order order = orderService.createOrderRequest(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    @GetMapping("/{orderReference}")
    public ResponseEntity<Order> getOrderByReference(@PathVariable String orderReference) {
        Order order = orderService.getOrderByReference(orderReference);
        return ResponseEntity.ok(order);
    }
}
