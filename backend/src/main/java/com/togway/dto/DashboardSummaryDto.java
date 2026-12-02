package com.togway.dto;

import com.togway.entity.InventoryTransaction;
import com.togway.entity.Order;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class DashboardSummaryDto {

    private long totalProducts;
    private long totalAvailableStock;
    private long lowStockCount;
    private long outOfStockCount;
    private long totalOrders;
    private long totalCustomers;
    private BigDecimal totalRevenue = BigDecimal.ZERO;
    private long pendingOrdersCount;
    private long confirmedOrdersCount;
    private long completedOrdersCount;

    private List<ProductDto> lowStockProducts = new ArrayList<>();
    private List<ProductDto> recentlyAddedProducts = new ArrayList<>();
    private List<Order> recentOrders = new ArrayList<>();
    private List<InventoryTransaction> recentInventoryTransactions = new ArrayList<>();
    private List<Map<String, Object>> salesStatistics = new ArrayList<>();

    public DashboardSummaryDto() {}

    public long getTotalProducts() { return totalProducts; }
    public void setTotalProducts(long totalProducts) { this.totalProducts = totalProducts; }

    public long getTotalAvailableStock() { return totalAvailableStock; }
    public void setTotalAvailableStock(long totalAvailableStock) { this.totalAvailableStock = totalAvailableStock; }

    public long getLowStockCount() { return lowStockCount; }
    public void setLowStockCount(long lowStockCount) { this.lowStockCount = lowStockCount; }

    public long getOutOfStockCount() { return outOfStockCount; }
    public void setOutOfStockCount(long outOfStockCount) { this.outOfStockCount = outOfStockCount; }

    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }

    public long getTotalCustomers() { return totalCustomers; }
    public void setTotalCustomers(long totalCustomers) { this.totalCustomers = totalCustomers; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public long getPendingOrdersCount() { return pendingOrdersCount; }
    public void setPendingOrdersCount(long pendingOrdersCount) { this.pendingOrdersCount = pendingOrdersCount; }

    public long getConfirmedOrdersCount() { return confirmedOrdersCount; }
    public void setConfirmedOrdersCount(long confirmedOrdersCount) { this.confirmedOrdersCount = confirmedOrdersCount; }

    public long getCompletedOrdersCount() { return completedOrdersCount; }
    public void setCompletedOrdersCount(long completedOrdersCount) { this.completedOrdersCount = completedOrdersCount; }

    public List<ProductDto> getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(List<ProductDto> lowStockProducts) { this.lowStockProducts = lowStockProducts; }

    public List<ProductDto> getRecentlyAddedProducts() { return recentlyAddedProducts; }
    public void setRecentlyAddedProducts(List<ProductDto> recentlyAddedProducts) { this.recentlyAddedProducts = recentlyAddedProducts; }

    public List<Order> getRecentOrders() { return recentOrders; }
    public void setRecentOrders(List<Order> recentOrders) { this.recentOrders = recentOrders; }

    public List<InventoryTransaction> getRecentInventoryTransactions() { return recentInventoryTransactions; }
    public void setRecentInventoryTransactions(List<InventoryTransaction> recentInventoryTransactions) { this.recentInventoryTransactions = recentInventoryTransactions; }

    public List<Map<String, Object>> getSalesStatistics() { return salesStatistics; }
    public void setSalesStatistics(List<Map<String, Object>> salesStatistics) { this.salesStatistics = salesStatistics; }
}
