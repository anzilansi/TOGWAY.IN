package com.togway.controller;

import com.togway.dto.CategoryDto;
import com.togway.dto.ProductDto;
import com.togway.dto.StoreSettingsDto;
import com.togway.service.CategoryService;
import com.togway.service.ProductService;
import com.togway.service.SettingsService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicProductController {

    private final ProductService productService;
    private final CategoryService categoryService;
    private final SettingsService settingsService;

    public PublicProductController(ProductService productService,
                                   CategoryService categoryService,
                                   SettingsService settingsService) {
        this.productService = productService;
        this.categoryService = categoryService;
        this.settingsService = settingsService;
    }

    @GetMapping("/products")
    public ResponseEntity<Page<ProductDto>> getProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "newest") String sort
    ) {
        Sort sortObj = switch (sort.toLowerCase()) {
            case "price-asc" -> Sort.by("regularPrice").ascending();
            case "price-desc" -> Sort.by("regularPrice").descending();
            case "name" -> Sort.by("name").ascending();
            default -> Sort.by("createdAt").descending();
        };

        Pageable pageable = PageRequest.of(page, size, sortObj);
        Page<ProductDto> products = productService.getPublicProducts(categoryId, keyword, pageable);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/products/{slug}")
    public ResponseEntity<ProductDto> getProductBySlug(@PathVariable String slug) {
        ProductDto product = productService.getProductBySlug(slug);
        return ResponseEntity.ok(product);
    }

    @GetMapping("/products/featured")
    public ResponseEntity<List<ProductDto>> getFeaturedProducts() {
        return ResponseEntity.ok(productService.getFeaturedProducts());
    }

    @GetMapping("/products/new-arrivals")
    public ResponseEntity<List<ProductDto>> getNewArrivals() {
        return ResponseEntity.ok(productService.getNewArrivals());
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> getCategories() {
        return ResponseEntity.ok(categoryService.getActiveCategories());
    }

    @GetMapping("/settings")
    public ResponseEntity<StoreSettingsDto> getStoreSettings() {
        return ResponseEntity.ok(settingsService.getSettings());
    }
}
