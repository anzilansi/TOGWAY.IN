package com.togway.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.togway.entity.*;
import com.togway.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class DataInitializerService implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializerService.class);

    private final AdminRepository adminRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;
    private final StoreSettingsRepository storeSettingsRepository;
    private final DiscountRepository discountRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    @Value("${admin.default.username:admin}")
    private String defaultAdminUsername;

    @Value("${admin.default.email:admin@togway.com}")
    private String defaultAdminEmail;

    @Value("${admin.default.password:Admin@Togway2026!}")
    private String defaultAdminPassword;

    public DataInitializerService(AdminRepository adminRepository,
                                  CategoryRepository categoryRepository,
                                  ProductRepository productRepository,
                                  ProductVariantRepository productVariantRepository,
                                  InventoryTransactionRepository inventoryTransactionRepository,
                                  StoreSettingsRepository storeSettingsRepository,
                                  DiscountRepository discountRepository,
                                  OrderRepository orderRepository,
                                  PasswordEncoder passwordEncoder,
                                  ObjectMapper objectMapper) {
        this.adminRepository = adminRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.productVariantRepository = productVariantRepository;
        this.inventoryTransactionRepository = inventoryTransactionRepository;
        this.storeSettingsRepository = storeSettingsRepository;
        this.discountRepository = discountRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(String... args) {
        initStoreSettings();
        initAdmin();
        initCatalog();
        initDiscounts();
        initSampleOrders();
    }

    private void initStoreSettings() {
        if (storeSettingsRepository.count() == 0) {
            log.info("Initializing default TOGWAY UNISEX store settings...");
            StoreSettings s = new StoreSettings();
            s.setStoreName("TOGWAY UNISEX");
            s.setPhoneNumber("9037432244");
            s.setWhatsappNumber("9037432244");
            s.setWhatsappCountryCode("91");
            s.setContactEmail("shereefmohmd2001@gmail.com");
            s.setStoreAddress("TOGWAY Studio & Flagship, Fashion Boulevard, MG Road, Ernakulam, Kerala 682016, India");
            s.setHeroHeadline("STYLE THAT MOVES WITH YOU.");
            s.setHeroSubtitle("100% Unisex Streetwear. Relaxed drapes and structured silhouettes designed for all.");
            s.setHeroBannerUrl("./images/hero_banner.jpg");
            s.setSecondaryBannerUrl("./images/oversized_tshirt.jpg");
            s.setTertiaryBannerUrl("./images/streetwear_hoodie.jpg");
            s.setPromoHeadline("THE UNISEX STREETWEAR COLLECTIVE");
            s.setPromoSubtitle("Heavyweight French Terry Hoodies, 5-Sleeve Tees & Wide-Leg Pants");
            s.setPromoBannerUrl("./images/streetwear_hoodie.jpg");
            s.setAnnouncementBar("Free Shipping across India on orders over ₹1,999 | Direct WhatsApp Ordering");
            s.setPrimaryColor("#282B4A");
            s.setSecondaryColor("#EEEBDA");
            storeSettingsRepository.save(s);
        }
    }

    private void initAdmin() {
        if (!adminRepository.existsByUsername(defaultAdminUsername)) {
            log.info("Creating default administrator account: {}", defaultAdminUsername);
            Admin admin = new Admin(
                    defaultAdminUsername,
                    defaultAdminEmail,
                    passwordEncoder.encode(defaultAdminPassword),
                    "Togway Store Administrator",
                    "ROLE_ADMIN"
            );
            adminRepository.save(admin);
            log.info("Default admin successfully initialized.");
        }
    }

    private void initCatalog() {
        // Check if new 7 pure unisex categories are seeded
        boolean hasFiveSleeve = categoryRepository.existsBySlug("five-sleeve");
        if (hasFiveSleeve && productRepository.count() > 0) {
            return;
        }

        // If transitioning from older catalog, clean old products and categories
        if (!hasFiveSleeve && productRepository.count() > 0) {
            log.info("Migrating catalog to exactly 7 pure unisex categories requested by user...");
            orderRepository.deleteAll();
            inventoryTransactionRepository.deleteAll();
            productVariantRepository.deleteAll();
            productRepository.deleteAll();
            categoryRepository.deleteAll();
        }

        log.info("Seeding initial fashion catalog with 7 pure unisex categories and products...");

        Category cShirts = categoryRepository.save(new Category("Shirts", "shirts", "Breathable resort-collar and relaxed unisex button-down shirts in versatile muted streetwear tones.", "./images/minimal_shirt.jpg", 1));
        Category cPants = categoryRepository.save(new Category("Pants", "pants", "Tailored relaxed-fit pleated trousers and wide-leg unisex pants.", "./images/relaxed_trousers.jpg", 2));
        Category cHoodies = categoryRepository.save(new Category("Hoodies", "hoodies", "Heavyweight 400 GSM French terry unisex hoodies with dropped shoulders.", "./images/streetwear_hoodie.jpg", 3));
        Category cFiveSleeve = categoryRepository.save(new Category("5-Sleeve", "five-sleeve", "Boxy drop-shoulder 5-sleeve tees engineered from 260 GSM combed cotton.", "./images/oversized_tshirt.jpg", 4));
        Category cFullSleeve = categoryRepository.save(new Category("Full Sleeve", "full-sleeve", "Heavyweight ribbed and waffle-knit full-sleeve unisex t-shirts.", "./images/unisex_jacket.jpg", 5));
        Category cTrackPants = categoryRepository.save(new Category("Track Pants", "track-pants", "Urban streetwear track pants with relaxed tapered fit and cargo pockets.", "./images/relaxed_trousers.jpg", 6));
        Category cAccessories = categoryRepository.save(new Category("Accessories", "accessories", "Tactical crossbody utility bags, minimalist caps, and streetwear accessories.", "./images/hero_banner.jpg", 7));

        // 1. Minimalist Draped Unisex Resort Shirt (Shirts)
        Product p1 = new Product(
                "Minimalist Draped Unisex Resort Shirt",
                "minimalist-draped-unisex-resort-shirt",
                "TGW-SHT-001",
                "Cut from a breathable, premium drapey rayon-blend fabric, this unisex resort-collar shirt features a relaxed boxy silhouette, mother-of-pearl buttons, and dropped shoulders.",
                new BigDecimal("1899.00"),
                new BigDecimal("1399.00"),
                cShirts
        );
        p1.setIsFeatured(true);
        p1.setIsNewArrival(true);
        p1.setImagesJson("[\"./images/minimal_shirt.jpg\", \"./images/oversized_tshirt.jpg\"]");
        p1 = productRepository.save(p1);
        createVariantWithStock(p1, "S", "Vanilla Cream", "#EEEBDA", "TGW-SHT-CRM-S", 8, 3);
        createVariantWithStock(p1, "M", "Vanilla Cream", "#EEEBDA", "TGW-SHT-CRM-M", 14, 3);
        createVariantWithStock(p1, "L", "Vanilla Cream", "#EEEBDA", "TGW-SHT-CRM-L", 9, 3);
        createVariantWithStock(p1, "XL", "Vanilla Cream", "#EEEBDA", "TGW-SHT-CRM-XL", 4, 3);

        // 2. Pleated Relaxed-Fit Unisex Trousers (Pants)
        Product p2 = new Product(
                "Pleated Relaxed-Fit Unisex Trousers",
                "pleated-relaxed-fit-unisex-trousers",
                "TGW-PNT-002",
                "Crafted with double front pleats and a relaxed wide-leg taper. Engineered from a crease-resistant cotton-poly blend with just enough weight to hold structured lines all day.",
                new BigDecimal("2499.00"),
                new BigDecimal("1799.00"),
                cPants
        );
        p2.setIsFeatured(true);
        p2.setIsNewArrival(false);
        p2.setImagesJson("[\"./images/relaxed_trousers.jpg\", \"./images/minimal_shirt.jpg\"]");
        p2 = productRepository.save(p2);
        createVariantWithStock(p2, "30", "Vanilla Cream", "#EEEBDA", "TGW-PNT-CRM-30", 12, 4);
        createVariantWithStock(p2, "32", "Vanilla Cream", "#EEEBDA", "TGW-PNT-CRM-32", 15, 4);
        createVariantWithStock(p2, "34", "Vanilla Cream", "#EEEBDA", "TGW-PNT-CRM-34", 8, 4);
        createVariantWithStock(p2, "32", "Midnight Indigo", "#20233F", "TGW-PNT-IND-32", 7, 4);

        // 3. Midnight Heavyweight Unisex Pullover Hoodie (Hoodies)
        Product p3 = new Product(
                "Midnight Heavyweight Unisex Pullover Hoodie",
                "midnight-heavyweight-unisex-pullover-hoodie",
                "TGW-HOD-003",
                "A heavyweight 400 GSM French terry hoodie in our signature Midnight Indigo hue. Double-layered hood without drawstrings for an ultra-clean profile, deep kangaroo pocket, and ribbed side gussets.",
                new BigDecimal("2899.00"),
                new BigDecimal("2199.00"),
                cHoodies
        );
        p3.setIsFeatured(true);
        p3.setIsNewArrival(true);
        p3.setImagesJson("[\"./images/streetwear_hoodie.jpg\", \"./images/hero_banner.jpg\"]");
        p3 = productRepository.save(p3);
        createVariantWithStock(p3, "S", "Midnight Indigo", "#282B4A", "TGW-HOD-IND-S", 8, 4);
        createVariantWithStock(p3, "M", "Midnight Indigo", "#282B4A", "TGW-HOD-IND-M", 14, 4);
        createVariantWithStock(p3, "L", "Midnight Indigo", "#282B4A", "TGW-HOD-IND-L", 11, 4);
        createVariantWithStock(p3, "XL", "Midnight Indigo", "#282B4A", "TGW-HOD-IND-XL", 5, 4);

        // 4. Boxy Dropped-Shoulder 5-Sleeve Unisex Tee (5-Sleeve)
        Product p4 = new Product(
                "Boxy Dropped-Shoulder 5-Sleeve Unisex Tee",
                "boxy-dropped-shoulder-5-sleeve-unisex-tee",
                "TGW-5SL-004",
                "Engineered from 260 GSM combed bio-washed cotton, this 5-sleeve tee falls just past the elbow with a boxy, structured silhouette. Features reinforced ribbed collar and clean split side seams.",
                new BigDecimal("1299.00"),
                new BigDecimal("899.00"),
                cFiveSleeve
        );
        p4.setIsFeatured(true);
        p4.setIsNewArrival(true);
        p4.setImagesJson("[\"./images/oversized_tshirt.jpg\", \"./images/minimal_shirt.jpg\"]");
        p4 = productRepository.save(p4);
        createVariantWithStock(p4, "S", "Vanilla Cream", "#EEEBDA", "TGW-5SL-CRM-S", 18, 5);
        createVariantWithStock(p4, "M", "Vanilla Cream", "#EEEBDA", "TGW-5SL-CRM-M", 22, 5);
        createVariantWithStock(p4, "L", "Vanilla Cream", "#EEEBDA", "TGW-5SL-CRM-L", 16, 5);
        createVariantWithStock(p4, "XL", "Vanilla Cream", "#EEEBDA", "TGW-5SL-CRM-XL", 9, 5);

        // 5. Heavyweight Ribbed Full Sleeve Unisex Tee (Full Sleeve)
        Product p5 = new Product(
                "Heavyweight Ribbed Full Sleeve Unisex Tee",
                "heavyweight-ribbed-full-sleeve-unisex-tee",
                "TGW-FSL-005",
                "Premium 280 GSM waffle-ribbed unisex full sleeve tee with snug cuffs and clean dropped shoulders. Perfect worn standalone or layered under utility shirts and jackets.",
                new BigDecimal("1699.00"),
                new BigDecimal("1199.00"),
                cFullSleeve
        );
        p5.setIsFeatured(true);
        p5.setIsNewArrival(true);
        p5.setImagesJson("[\"./images/unisex_jacket.jpg\", \"./images/streetwear_hoodie.jpg\"]");
        p5 = productRepository.save(p5);
        createVariantWithStock(p5, "S", "Midnight Indigo", "#282B4A", "TGW-FSL-IND-S", 7, 3);
        createVariantWithStock(p5, "M", "Midnight Indigo", "#282B4A", "TGW-FSL-IND-M", 12, 3);
        createVariantWithStock(p5, "L", "Midnight Indigo", "#282B4A", "TGW-FSL-IND-L", 8, 3);
        createVariantWithStock(p5, "XL", "Midnight Indigo", "#282B4A", "TGW-FSL-IND-XL", 3, 3);

        // 6. Wide-Leg Cargo Streetwear Track Pants (Track Pants)
        Product p6 = new Product(
                "Wide-Leg Cargo Streetwear Track Pants",
                "wide-leg-cargo-streetwear-track-pants",
                "TGW-TRK-006",
                "Relaxed urban track pants made from breathable loopback French terry. Features bungee-cord ankle adjusters, deep 3D cargo pockets, and elasticated drawstring waistband.",
                new BigDecimal("2299.00"),
                new BigDecimal("1699.00"),
                cTrackPants
        );
        p6.setIsFeatured(true);
        p6.setIsNewArrival(true);
        p6.setImagesJson("[\"./images/relaxed_trousers.jpg\", \"./images/streetwear_hoodie.jpg\"]");
        p6 = productRepository.save(p6);
        createVariantWithStock(p6, "S", "Midnight Indigo", "#282B4A", "TGW-TRK-IND-S", 6, 3);
        createVariantWithStock(p6, "M", "Midnight Indigo", "#282B4A", "TGW-TRK-IND-M", 11, 3);
        createVariantWithStock(p6, "L", "Midnight Indigo", "#282B4A", "TGW-TRK-IND-L", 8, 3);
        createVariantWithStock(p6, "XL", "Midnight Indigo", "#282B4A", "TGW-TRK-IND-XL", 3, 3);

        // 7. Utility Tactical Crossbody Bag & Streetwear Cap Set (Accessories)
        Product p7 = new Product(
                "Utility Tactical Crossbody Bag & Streetwear Cap Set",
                "utility-tactical-crossbody-bag-and-streetwear-cap-set",
                "TGW-ACC-007",
                "A modular everyday streetwear kit featuring a weatherproof Cordura cross-body sling bag with quick-release buckle and an embroidered washed cotton dad cap.",
                new BigDecimal("1199.00"),
                new BigDecimal("799.00"),
                cAccessories
        );
        p7.setIsFeatured(true);
        p7.setIsNewArrival(false);
        p7.setImagesJson("[\"./images/hero_banner.jpg\", \"./images/minimal_shirt.jpg\"]");
        p7 = productRepository.save(p7);
        createVariantWithStock(p7, "Free Size", "Matte Black", "#1E2238", "TGW-ACC-BLK-FS", 15, 4);
        createVariantWithStock(p7, "Free Size", "Vanilla Cream", "#EEEBDA", "TGW-ACC-CRM-FS", 10, 4);

        log.info("Catalog seeding finished successfully with 7 pure unisex categories.");
    }

    private void initDiscounts() {
        if (discountRepository.count() == 0) {
            log.info("Seeding initial discount coupons...");
            Discount d1 = new Discount("TOGWAY10", "10% off on all orders above ₹1,499",
                    Discount.Type.PERCENTAGE, new BigDecimal("10.00"), new BigDecimal("1499.00"),
                    LocalDateTime.now().plusMonths(6));
            d1.setMaxDiscountAmount(new BigDecimal("500.00"));
            discountRepository.save(d1);

            Discount d2 = new Discount("FIRSTDROP", "Flat ₹300 off on first order above ₹1,999",
                    Discount.Type.FIXED, new BigDecimal("300.00"), new BigDecimal("1999.00"),
                    LocalDateTime.now().plusMonths(6));
            discountRepository.save(d2);

            Discount d3 = new Discount("STREET15", "15% off on orders above ₹2,499",
                    Discount.Type.PERCENTAGE, new BigDecimal("15.00"), new BigDecimal("2499.00"),
                    LocalDateTime.now().plusMonths(6));
            discountRepository.save(d3);

            log.info("Discounts seeded successfully.");
        }
    }

    private void initSampleOrders() {
        if (orderRepository.count() == 0 && productVariantRepository.count() > 0) {
            log.info("Seeding initial store orders...");
            ProductVariant v1 = productVariantRepository.findAll().get(0);

            Order o1 = new Order();
            o1.setOrderReference("TGW-ORD-2026-8801");
            o1.setCustomerName("Rahul Sharma");
            o1.setCustomerPhone("9876543210");
            o1.setCustomerEmail("rahul.sharma@example.com");
            o1.setDeliveryAddress("42 MG Road, Ernakulam, Kerala 682016");
            o1.setSubtotalAmount(new BigDecimal("1798.00"));
            o1.setDiscountAmount(BigDecimal.ZERO);
            o1.setTotalAmount(new BigDecimal("1798.00"));
            o1.setOrderStatus(Order.Status.CONFIRMED);
            o1.setIsStockDeducted(true);

            OrderItem item1 = new OrderItem(
                    o1,
                    v1.getProduct().getId(),
                    v1.getId(),
                    v1.getProduct().getName(),
                    v1.getSize(),
                    v1.getColor(),
                    new BigDecimal("899.00"),
                    2
            );
            o1.addItem(item1);
            orderRepository.save(o1);

            Order o2 = new Order();
            o2.setOrderReference("TGW-ORD-2026-8802");
            o2.setCustomerName("Ananya Nair");
            o2.setCustomerPhone("9988776655");
            o2.setCustomerEmail("ananya.nair@example.com");
            o2.setDeliveryAddress("15 Indiranagar 100ft Road, Bangalore, Karnataka 560038");
            o2.setSubtotalAmount(new BigDecimal("2199.00"));
            o2.setDiscountAmount(BigDecimal.ZERO);
            o2.setTotalAmount(new BigDecimal("2199.00"));
            o2.setOrderStatus(Order.Status.PENDING_CONFIRMATION);
            o2.setIsStockDeducted(false);

            OrderItem item2 = new OrderItem(
                    o2,
                    v1.getProduct().getId(),
                    v1.getId(),
                    v1.getProduct().getName(),
                    v1.getSize(),
                    v1.getColor(),
                    new BigDecimal("2199.00"),
                    1
            );
            o2.addItem(item2);
            orderRepository.save(o2);

            log.info("Sample orders seeded successfully.");
        }
    }

    private void createVariantWithStock(Product product, String size, String color, String colorHex,
                                        String sku, int stock, int lowStockThreshold) {
        ProductVariant variant = new ProductVariant(
                product, size, color, colorHex, sku, stock, lowStockThreshold
        );
        ProductVariant saved = productVariantRepository.save(variant);

        if (stock > 0) {
            InventoryTransaction tx = new InventoryTransaction(
                    saved,
                    InventoryTransaction.Type.STOCK_IN,
                    stock,
                    0,
                    stock,
                    "Initial Catalog Stocking",
                    "INIT-BATCH-01",
                    "system"
            );
            inventoryTransactionRepository.save(tx);
        }
    }
}
