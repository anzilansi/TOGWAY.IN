package com.togway.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.togway.dto.ProductDto;
import com.togway.dto.ProductVariantDto;
import com.togway.entity.Category;
import com.togway.entity.Product;
import com.togway.entity.ProductVariant;
import com.togway.repository.CategoryRepository;
import com.togway.repository.ProductRepository;
import com.togway.repository.ProductVariantRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CategoryRepository categoryRepository;
    private final ObjectMapper objectMapper;

    public ProductService(ProductRepository productRepository,
                          ProductVariantRepository productVariantRepository,
                          CategoryRepository categoryRepository,
                          ObjectMapper objectMapper) {
        this.productRepository = productRepository;
        this.productVariantRepository = productVariantRepository;
        this.categoryRepository = categoryRepository;
        this.objectMapper = objectMapper;
    }

    public Page<ProductDto> getPublicProducts(Long categoryId, String keyword, Pageable pageable) {
        return productRepository.searchPublicProducts(categoryId, keyword, pageable)
                .map(this::toDto);
    }

    public List<ProductDto> getFeaturedProducts() {
        return productRepository.findByIsActiveTrueAndIsFeaturedTrue()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<ProductDto> getNewArrivals() {
        return productRepository.findByIsActiveTrueAndIsNewArrivalTrue()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public ProductDto getProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with slug: " + slug));
        return toDto(product);
    }

    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with ID: " + id));
        return toDto(product);
    }

    public Page<ProductDto> getAdminProducts(String keyword, Long categoryId, Boolean isActive, Pageable pageable) {
        return productRepository.searchAdminProducts(keyword, categoryId, isActive, pageable)
                .map(this::toDto);
    }

    @Transactional
    public ProductDto createProduct(ProductDto dto) {
        String slug = generateSlug(dto.getName());
        Category category = null;
        if (dto.getCategoryId() != null) {
            category = categoryRepository.findById(dto.getCategoryId()).orElse(null);
        }

        Product product = new Product(
                dto.getName(),
                slug,
                dto.getSku(),
                dto.getDescription(),
                dto.getRegularPrice(),
                dto.getSalePrice(),
                category
        );

        if (dto.getIsFeatured() != null) product.setIsFeatured(dto.getIsFeatured());
        if (dto.getIsNewArrival() != null) product.setIsNewArrival(dto.getIsNewArrival());
        if (dto.getIsActive() != null) product.setIsActive(dto.getIsActive());

        try {
            product.setImagesJson(objectMapper.writeValueAsString(dto.getImages() != null ? dto.getImages() : List.of()));
        } catch (Exception e) {
            product.setImagesJson("[]");
        }

        if (dto.getVariants() != null) {
            for (ProductVariantDto vDto : dto.getVariants()) {
                String variantSku = vDto.getSku() != null && !vDto.getSku().isBlank()
                        ? vDto.getSku()
                        : dto.getSku() + "-" + vDto.getSize() + "-" + (vDto.getColor() != null ? vDto.getColor().replaceAll("\\s+", "") : "DEF");

                ProductVariant variant = new ProductVariant(
                        product,
                        vDto.getSize(),
                        vDto.getColor(),
                        vDto.getColorHex(),
                        variantSku,
                        vDto.getStockQuantity(),
                        vDto.getLowStockThreshold()
                );
                product.addVariant(variant);
            }
        }

        Product saved = productRepository.save(product);
        return toDto(saved);
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductDto dto) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with ID: " + id));

        product.setName(dto.getName());
        product.setSku(dto.getSku());
        product.setDescription(dto.getDescription());
        product.setRegularPrice(dto.getRegularPrice());
        product.setSalePrice(dto.getSalePrice());

        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId()).orElse(null);
            product.setCategory(category);
        } else {
            product.setCategory(null);
        }

        if (dto.getIsFeatured() != null) product.setIsFeatured(dto.getIsFeatured());
        if (dto.getIsNewArrival() != null) product.setIsNewArrival(dto.getIsNewArrival());
        if (dto.getIsActive() != null) product.setIsActive(dto.getIsActive());

        try {
            if (dto.getImages() != null) {
                product.setImagesJson(objectMapper.writeValueAsString(dto.getImages()));
            }
        } catch (Exception ignored) {}

        // Update or add variants
        if (dto.getVariants() != null) {
            // Keep track of existing
            for (ProductVariantDto vDto : dto.getVariants()) {
                if (vDto.getId() != null) {
                    productVariantRepository.findById(vDto.getId()).ifPresent(existing -> {
                        existing.setSize(vDto.getSize());
                        existing.setColor(vDto.getColor());
                        existing.setColorHex(vDto.getColorHex());
                        existing.setStockQuantity(vDto.getStockQuantity());
                        if (vDto.getLowStockThreshold() != null) {
                            existing.setLowStockThreshold(vDto.getLowStockThreshold());
                        }
                    });
                } else {
                    String vSku = vDto.getSku() != null && !vDto.getSku().isBlank()
                            ? vDto.getSku()
                            : product.getSku() + "-" + vDto.getSize() + "-" + vDto.getColor().replaceAll("\\s+", "");

                    ProductVariant newVariant = new ProductVariant(
                            product,
                            vDto.getSize(),
                            vDto.getColor(),
                            vDto.getColorHex(),
                            vSku,
                            vDto.getStockQuantity(),
                            vDto.getLowStockThreshold()
                    );
                    product.addVariant(newVariant);
                }
            }
        }

        Product updated = productRepository.save(product);
        return toDto(updated);
    }

    @Transactional
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public ProductDto toDto(Product product) {
        ProductDto dto = new ProductDto();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setSlug(product.getSlug());
        dto.setSku(product.getSku());
        dto.setDescription(product.getDescription());
        dto.setRegularPrice(product.getRegularPrice());
        dto.setSalePrice(product.getSalePrice());

        if (product.getCategory() != null) {
            dto.setCategoryId(product.getCategory().getId());
            dto.setCategoryName(product.getCategory().getName());
        }

        dto.setIsFeatured(product.getIsFeatured());
        dto.setIsNewArrival(product.getIsNewArrival());
        dto.setIsActive(product.getIsActive());

        try {
            if (product.getImagesJson() != null && !product.getImagesJson().isBlank()) {
                List<String> imgList = objectMapper.readValue(product.getImagesJson(), new TypeReference<List<String>>() {});
                dto.setImages(imgList);
            }
        } catch (Exception e) {
            dto.setImages(new ArrayList<>());
        }

        if (product.getVariants() != null) {
            List<ProductVariantDto> vDtos = product.getVariants().stream().map(v -> {
                ProductVariantDto vDto = new ProductVariantDto();
                vDto.setId(v.getId());
                vDto.setProductId(product.getId());
                vDto.setSize(v.getSize());
                vDto.setColor(v.getColor());
                vDto.setColorHex(v.getColorHex());
                vDto.setSku(v.getSku());
                vDto.setStockQuantity(v.getStockQuantity());
                vDto.setLowStockThreshold(v.getLowStockThreshold());
                return vDto;
            }).collect(Collectors.toList());
            dto.setVariants(vDtos);
        }

        dto.setTotalStock(product.getTotalStock());
        return dto;
    }

    private String generateSlug(String input) {
        if (input == null) return "";
        return input.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-");
    }
}
