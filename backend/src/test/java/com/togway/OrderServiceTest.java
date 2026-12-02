package com.togway;

import com.togway.dto.OrderCreateDto;
import com.togway.dto.OrderItemDto;
import com.togway.dto.OrderStatusUpdateDto;
import com.togway.entity.Order;
import com.togway.entity.Product;
import com.togway.entity.ProductVariant;
import com.togway.repository.OrderRepository;
import com.togway.repository.ProductRepository;
import com.togway.repository.ProductVariantRepository;
import com.togway.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class OrderServiceTest {

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductVariantRepository productVariantRepository;

    @Autowired
    private ProductRepository productRepository;

    private ProductVariant testVariant;

    @BeforeEach
    void setUp() {
        String uid = UUID.randomUUID().toString().substring(0, 8);
        Product product = new Product(
                "Order Test Jacket " + uid, "order-test-jacket-" + uid, "ORD-TEST-JAC-" + uid,
                "Description", new BigDecimal("2500.00"), new BigDecimal("2000.00"), null
        );
        product = productRepository.save(product);

        testVariant = new ProductVariant(
                product, "L", "Navy", "#282B4A", "ORD-TEST-JAC-" + uid + "-NVY-L", 20, 5
        );
        testVariant = productVariantRepository.save(testVariant);
    }

    @Test
    @DisplayName("Creating order request sets PENDING_CONFIRMATION and does NOT deduct stock yet")
    void testOrderCreation() {
        OrderCreateDto dto = new OrderCreateDto();
        dto.setCustomerName("Rahul Sharma");
        dto.setCustomerPhone("9876543210");
        dto.setDeliveryAddress("Kochi, Kerala");

        OrderItemDto item = new OrderItemDto();
        item.setVariantId(testVariant.getId());
        item.setQuantity(2);
        dto.setItems(List.of(item));

        Order order = orderService.createOrderRequest(dto);

        assertNotNull(order.getId());
        assertNotNull(order.getOrderReference());
        assertEquals(Order.Status.PENDING_CONFIRMATION, order.getOrderStatus());
        assertFalse(order.getIsStockDeducted());
        assertEquals(new BigDecimal("4000.00"), order.getTotalAmount()); // 2 * 2000 sale price

        // Stock must still be 20
        ProductVariant variant = productVariantRepository.findById(testVariant.getId()).orElseThrow();
        assertEquals(20, variant.getStockQuantity());
    }

    @Test
    @DisplayName("Admin order confirmation deducts stock atomically")
    void testOrderConfirmationDeductStock() {
        OrderCreateDto dto = new OrderCreateDto();
        dto.setCustomerName("Ananya Verma");
        dto.setCustomerPhone("9123456789");

        OrderItemDto item = new OrderItemDto();
        item.setVariantId(testVariant.getId());
        item.setQuantity(3);
        dto.setItems(List.of(item));

        Order order = orderService.createOrderRequest(dto);

        // Admin confirms order
        Order confirmed = orderService.confirmOrder(order.getId(), "admin");

        assertEquals(Order.Status.CONFIRMED, confirmed.getOrderStatus());
        assertTrue(confirmed.getIsStockDeducted());

        // Stock must be 20 - 3 = 17
        ProductVariant variant = productVariantRepository.findById(testVariant.getId()).orElseThrow();
        assertEquals(17, variant.getStockQuantity());
    }

    @Test
    @DisplayName("Cancelling a confirmed order restores deducted stock exactly once")
    void testOrderCancellationRestoresStock() {
        OrderCreateDto dto = new OrderCreateDto();
        dto.setCustomerName("Kiran Kumar");
        dto.setCustomerPhone("9988776655");

        OrderItemDto item = new OrderItemDto();
        item.setVariantId(testVariant.getId());
        item.setQuantity(4);
        dto.setItems(List.of(item));

        Order order = orderService.createOrderRequest(dto);
        orderService.confirmOrder(order.getId(), "admin");

        // Verify stock is 16
        ProductVariant variantAfterConfirm = productVariantRepository.findById(testVariant.getId()).orElseThrow();
        assertEquals(16, variantAfterConfirm.getStockQuantity());

        // Cancel order
        OrderStatusUpdateDto cancelDto = new OrderStatusUpdateDto();
        cancelDto.setStatus("CANCELLED");
        cancelDto.setNote("Customer requested cancellation on WhatsApp");
        Order cancelled = orderService.updateOrderStatus(order.getId(), cancelDto, "admin");

        assertEquals(Order.Status.CANCELLED, cancelled.getOrderStatus());
        assertFalse(cancelled.getIsStockDeducted());

        // Stock must be restored to 20
        ProductVariant variantAfterCancel = productVariantRepository.findById(testVariant.getId()).orElseThrow();
        assertEquals(20, variantAfterCancel.getStockQuantity());

        // Cancelling again should NOT restore stock twice!
        orderService.updateOrderStatus(order.getId(), cancelDto, "admin");
        ProductVariant variantAfterDuplicateCancel = productVariantRepository.findById(testVariant.getId()).orElseThrow();
        assertEquals(20, variantAfterDuplicateCancel.getStockQuantity());
    }
}
