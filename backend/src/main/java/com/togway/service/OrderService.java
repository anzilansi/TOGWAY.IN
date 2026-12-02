package com.togway.service;

import com.togway.dto.OrderCreateDto;
import com.togway.dto.OrderItemDto;
import com.togway.dto.OrderStatusUpdateDto;
import com.togway.entity.Order;
import com.togway.entity.OrderItem;
import com.togway.entity.Product;
import com.togway.entity.ProductVariant;
import com.togway.repository.OrderRepository;
import com.togway.repository.ProductVariantRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductVariantRepository productVariantRepository;
    private final InventoryService inventoryService;
    private final DiscountService discountService;
    private final SecureRandom random = new SecureRandom();

    public OrderService(OrderRepository orderRepository,
                        ProductVariantRepository productVariantRepository,
                        InventoryService inventoryService,
                        DiscountService discountService) {
        this.orderRepository = orderRepository;
        this.productVariantRepository = productVariantRepository;
        this.inventoryService = inventoryService;
        this.discountService = discountService;
    }

    /**
     * Creates an order request placed via the website or WhatsApp checkout.
     * Initial status is PENDING_CONFIRMATION. Stock is NOT yet permanently deducted.
     * Recalculates unit prices from the database for security.
     */
    @Transactional
    public Order createOrderRequest(OrderCreateDto dto) {
        Order order = new Order();
        String ref = generateOrderReference();
        order.setOrderReference(ref);
        order.setCustomerName(dto.getCustomerName() != null ? dto.getCustomerName() : "Guest Shopper");
        order.setCustomerPhone(dto.getCustomerPhone());
        order.setCustomerEmail(dto.getCustomerEmail());
        order.setDeliveryAddress(dto.getDeliveryAddress());
        order.setOrderNotes(dto.getOrderNotes());
        order.setOrderStatus(Order.Status.PENDING_CONFIRMATION);
        order.setIsStockDeducted(false);

        BigDecimal subtotal = BigDecimal.ZERO;

        for (OrderItemDto itemDto : dto.getItems()) {
            ProductVariant variant = productVariantRepository.findById(itemDto.getVariantId())
                    .orElseThrow(() -> new IllegalArgumentException("Variant not found: " + itemDto.getVariantId()));

            Product product = variant.getProduct();
            BigDecimal unitPrice = product.getSalePrice() != null && product.getSalePrice().compareTo(BigDecimal.ZERO) > 0
                    ? product.getSalePrice()
                    : product.getRegularPrice();

            OrderItem item = new OrderItem(
                    order,
                    product.getId(),
                    variant.getId(),
                    product.getName(),
                    variant.getSize(),
                    variant.getColor(),
                    unitPrice,
                    itemDto.getQuantity()
            );

            subtotal = subtotal.add(item.getTotalPrice());
            order.addItem(item);
        }

        order.setSubtotalAmount(subtotal);

        BigDecimal discountAmount = BigDecimal.ZERO;
        if (dto.getDiscountCode() != null && !dto.getDiscountCode().isBlank()) {
            Map<String, Object> discountRes = discountService.validateAndApply(dto.getDiscountCode(), subtotal);
            if (Boolean.TRUE.equals(discountRes.get("valid"))) {
                discountAmount = (BigDecimal) discountRes.get("discountAmount");
            }
        }

        order.setDiscountAmount(discountAmount);
        BigDecimal total = subtotal.subtract(discountAmount);
        order.setTotalAmount(total.compareTo(BigDecimal.ZERO) >= 0 ? total : BigDecimal.ZERO);

        return orderRepository.save(order);
    }

    /**
     * Admin confirmation workflow:
     * Validates availability, deducts stock atomically, and transitions to CONFIRMED.
     */
    @Transactional
    public Order confirmOrder(Long orderId, String adminUsername) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with ID: " + orderId));

        if (order.getOrderStatus() == Order.Status.CANCELLED) {
            throw new IllegalStateException("Cannot confirm a cancelled order.");
        }

        if (Boolean.TRUE.equals(order.getIsStockDeducted())) {
            // Already confirmed/deducted
            order.setOrderStatus(Order.Status.CONFIRMED);
            return orderRepository.save(order);
        }

        // Deduct stock atomically for each item
        for (OrderItem item : order.getItems()) {
            inventoryService.deductStockForOrder(
                    item.getVariantId(),
                    item.getQuantity(),
                    order.getOrderReference(),
                    adminUsername
            );
        }

        order.setIsStockDeducted(true);
        order.setOrderStatus(Order.Status.CONFIRMED);
        return orderRepository.save(order);
    }

    /**
     * Admin status update workflow:
     * Handles transitions (PROCESSING, SHIPPED, DELIVERED, CANCELLED).
     * If transitioning to CANCELLED and stock was deducted, restores stock exactly once!
     */
    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatusUpdateDto dto, String adminUsername) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with ID: " + orderId));

        Order.Status targetStatus = Order.Status.valueOf(dto.getStatus().toUpperCase());

        if (targetStatus == Order.Status.CONFIRMED && !Boolean.TRUE.equals(order.getIsStockDeducted())) {
            return confirmOrder(orderId, adminUsername);
        }

        if (targetStatus == Order.Status.CANCELLED && Boolean.TRUE.equals(order.getIsStockDeducted())) {
            // Restore inventory exactly once
            for (OrderItem item : order.getItems()) {
                inventoryService.restoreStockForOrder(
                        item.getVariantId(),
                        item.getQuantity(),
                        order.getOrderReference(),
                        adminUsername
                );
            }
            order.setIsStockDeducted(false);
        }

        order.setOrderStatus(targetStatus);
        if (dto.getNote() != null && !dto.getNote().isBlank()) {
            String existingNotes = order.getOrderNotes() != null ? order.getOrderNotes() + "\n" : "";
            order.setOrderNotes(existingNotes + "[" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm")) + "] " + dto.getNote());
        }

        return orderRepository.save(order);
    }

    public Page<Order> getOrders(Order.Status status, String query, Pageable pageable) {
        return orderRepository.searchOrders(status, query, pageable);
    }

    public Order getOrderByReference(String orderReference) {
        return orderRepository.findByOrderReference(orderReference)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with reference: " + orderReference));
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with ID: " + id));
    }

    private String generateOrderReference() {
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMdd"));
        int rand = 1000 + random.nextInt(9000);
        return "TGW-" + datePart + "-" + rand;
    }
}
