package com.togway.controller;

import com.togway.dto.DashboardSummaryDto;
import com.togway.dto.ProductDto;
import com.togway.entity.Order;
import com.togway.repository.InventoryTransactionRepository;
import com.togway.repository.OrderRepository;
import com.togway.repository.ProductRepository;
import com.togway.repository.ProductVariantRepository;
import com.togway.service.InventoryService;
import com.togway.service.ProductService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/admin/dashboard")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDashboardController {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final OrderRepository orderRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;
    private final ProductService productService;
    private final InventoryService inventoryService;

    public AdminDashboardController(ProductRepository productRepository,
                                    ProductVariantRepository productVariantRepository,
                                    OrderRepository orderRepository,
                                    InventoryTransactionRepository inventoryTransactionRepository,
                                    ProductService productService,
                                    InventoryService inventoryService) {
        this.productRepository = productRepository;
        this.productVariantRepository = productVariantRepository;
        this.orderRepository = orderRepository;
        this.inventoryTransactionRepository = inventoryTransactionRepository;
        this.productService = productService;
        this.inventoryService = inventoryService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDto> getDashboardSummary() {
        DashboardSummaryDto summary = new DashboardSummaryDto();

        summary.setTotalProducts(productRepository.count());
        summary.setTotalAvailableStock(productVariantRepository.sumTotalStock());
        summary.setLowStockCount(productVariantRepository.countLowStockVariants());
        summary.setOutOfStockCount(productVariantRepository.countOutOfStockVariants());

        summary.setTotalOrders(orderRepository.count());
        summary.setTotalCustomers(orderRepository.countDistinctCustomers());
        BigDecimal revenue = orderRepository.sumTotalRevenue();
        summary.setTotalRevenue(revenue != null ? revenue : BigDecimal.ZERO);

        summary.setPendingOrdersCount(orderRepository.countByOrderStatus(Order.Status.PENDING_CONFIRMATION));
        summary.setConfirmedOrdersCount(orderRepository.countByOrderStatus(Order.Status.CONFIRMED));
        summary.setCompletedOrdersCount(orderRepository.countByOrderStatus(Order.Status.DELIVERED));

        // Recently added products (top 5)
        List<ProductDto> recentProducts = productRepository.findAll(
                PageRequest.of(0, 5, Sort.by("createdAt").descending())
        ).stream().map(productService::toDto).toList();
        summary.setRecentlyAddedProducts(recentProducts);

        // Low stock products
        summary.setLowStockProducts(inventoryService.getLowStockVariants().stream().map(v -> {
            ProductDto p = new ProductDto();
            p.setId(v.getProductId());
            p.setSku(v.getSku());
            p.setTotalStock(v.getStockQuantity());
            return p;
        }).limit(6).toList());

        // Recent orders (top 10)
        summary.setRecentOrders(orderRepository.findTop10ByOrderByCreatedAtDesc());

        // Recent inventory activity (top 10)
        summary.setRecentInventoryTransactions(inventoryTransactionRepository.findTop10ByOrderByCreatedAtDesc());

        // 7-day Sales Statistics
        List<Map<String, Object>> salesStats = new ArrayList<>();
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd MMM");
        LocalDate today = LocalDate.now();
        List<Order> allOrders = orderRepository.findAll();

        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            String dayLabel = date.format(dtf);

            BigDecimal dayRevenue = allOrders.stream()
                    .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().isEqual(date))
                    .filter(o -> o.getOrderStatus() != Order.Status.CANCELLED)
                    .map(Order::getTotalAmount)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            long orderCount = allOrders.stream()
                    .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().isEqual(date))
                    .count();

            Map<String, Object> stat = new HashMap<>();
            stat.put("date", dayLabel);
            stat.put("revenue", dayRevenue);
            stat.put("orders", orderCount);
            salesStats.add(stat);
        }
        summary.setSalesStatistics(salesStats);

        return ResponseEntity.ok(summary);
    }
}
