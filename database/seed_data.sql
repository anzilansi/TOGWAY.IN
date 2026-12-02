-- ==============================================================
-- TOGWAY UNISEX — Seed Data Script
-- ==============================================================

USE togway_unisex;

-- 1. Store Settings Initializer
INSERT INTO store_settings (
    id, store_name, logo_url, phone_number, whatsapp_number, whatsapp_country_code,
    contact_email, store_address, currency_symbol, low_stock_threshold,
    hero_headline, hero_subtitle, hero_banner_url, announcement_bar,
    primary_color, secondary_color, instagram_url, facebook_url,
    delivery_info, return_policy
) VALUES (
    1,
    'TOGWAY UNISEX',
    '',
    '9037432244',
    '9037432244',
    '91',
    'support@togwayunisex.com',
    'TOGWAY Studio & Flagship, Fashion Boulevard, MG Road, Ernakulam, Kerala 682016, India',
    '₹',
    5,
    'STYLE THAT MOVES WITH YOU.',
    'Discover your everyday style with TOGWAY UNISEX.',
    '/images/hero_banner.jpg',
    'Free Shipping across India on orders over ₹1,999 | WhatsApp Direct Ordering Active',
    '#282B4A',
    '#EEEBDA',
    'https://instagram.com/togwayunisex',
    'https://facebook.com/togwayunisex',
    'Standard delivery across India in 3-5 business days. Express delivery available on request.',
    'Hassle-free 7-day exchange policy for size or color adjustments in original unworn condition.'
) ON DUPLICATE KEY UPDATE store_name = VALUES(store_name);

-- 2. Initial Admin Account (Password: Admin@Togway2026! -> BCrypt hash)
INSERT INTO admins (
    username, email, password_hash, full_name, role
) VALUES (
    'admin',
    'admin@togway.com',
    '$2a$10$wE8wUuXp9G5Rz1gN3P1ySe8b/oK2lR4vH5c8Z1d0K.bC5eO.tZ8aW',
    'Togway Store Administrator',
    'ROLE_ADMIN'
) ON DUPLICATE KEY UPDATE username = VALUES(username);

-- 3. Categories
INSERT INTO categories (id, name, slug, description, image_url, display_order) VALUES
(1, 'T-Shirts', 't-shirts', 'Heavyweight cotton and breathable oversized silhouettes designed for effortless everyday wear.', '/images/oversized_tshirt.jpg', 1),
(2, 'Hoodies & Sweatshirts', 'hoodies', 'Premium French terry and fleece hoodies with tailored streetwear cuts and dropped shoulders.', '/images/streetwear_hoodie.jpg', 2),
(3, 'Jackets & Outerwear', 'jackets', 'Structured unisex denim and utility jackets crafted for timeless layered styling.', '/images/unisex_jacket.jpg', 3),
(4, 'Trousers & Chinos', 'trousers', 'Tailored relaxed-fit pleated trousers that move seamlessly between casual and smart looks.', '/images/relaxed_trousers.jpg', 4),
(5, 'Shirts', 'shirts', 'Breathable resort-collar and relaxed button-down shirts in versatile muted tones.', '/images/minimal_shirt.jpg', 5),
(6, 'Jeans & Denim', 'jeans', 'Vintage washed straight-leg and relaxed fit denim engineered for all-day comfort.', '/images/unisex_jacket.jpg', 6),
(7, 'Accessories', 'accessories', 'Curated minimalist totes, socks, and everyday streetwear essentials.', '/images/hero_banner.jpg', 7)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 4. Sample Products
INSERT INTO products (
    id, name, slug, sku, description, regular_price, sale_price, category_id, is_featured, is_new_arrival, is_active, images_json
) VALUES
(
    1,
    'Heavyweight Oversized Unisex Tee',
    'heavyweight-oversized-unisex-tee',
    'TGW-TEE-001',
    'Engineered from 260 GSM combed bio-washed cotton, this oversized unisex t-shirt provides a structured drape that holds its shape wash after wash. Features reinforced ribbed crew neck and dropped shoulders.',
    1299.00,
    899.00,
    1,
    TRUE,
    TRUE,
    TRUE,
    '["/images/oversized_tshirt.jpg"]'
),
(
    2,
    'Midnight Indigo Streetwear Pullover Hoodie',
    'midnight-indigo-streetwear-pullover-hoodie',
    'TGW-HOD-002',
    'A heavyweight 400 GSM French terry hoodie in our signature Midnight Indigo hue. Double-layered hood without drawstrings for an ultra-clean contemporary profile, deep kangaroo pocket, and ribbed side gussets.',
    2899.00,
    2199.00,
    2,
    TRUE,
    TRUE,
    TRUE,
    '["/images/streetwear_hoodie.jpg"]'
),
(
    3,
    'Artisanal Contrast-Collar Utility Jacket',
    'artisanal-contrast-collar-utility-jacket',
    'TGW-JAC-003',
    'A standout piece in Vanilla Cream heavy canvas with raw deep denim collar and patch pockets. Custom brass hardware, relaxed unisex block, and durable double-needle stitching throughout.',
    3999.00,
    3199.00,
    3,
    TRUE,
    TRUE,
    TRUE,
    '["/images/unisex_jacket.jpg"]'
),
(
    4,
    'Pleated Relaxed-Fit Unisex Trousers',
    'pleated-relaxed-fit-unisex-trousers',
    'TGW-TRS-004',
    'Crafted with double front pleats and a relaxed wide-leg taper. Made from a premium cotton-poly blend with just enough drape. Side welt pockets and hidden waist adjuster tabs.',
    2499.00,
    1799.00,
    4,
    TRUE,
    FALSE,
    TRUE,
    '["/images/relaxed_trousers.jpg"]'
),
(
    5,
    'Minimalist Draped Resort Shirt',
    'minimalist-draped-resort-shirt',
    'TGW-SHT-005',
    'Relaxed camp-collar shirt cut from fluid breathable rayon blend. Features subtle lavender piped detailing on pocket and cuffs. Ideal for layering over our oversized tees.',
    1899.00,
    1399.00,
    5,
    FALSE,
    TRUE,
    TRUE,
    '["/images/minimal_shirt.jpg"]'
)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 5. Product Variants (Separate stock for each size and color combination)
INSERT INTO product_variants (
    id, product_id, size, color, color_hex, sku, stock_quantity, low_stock_threshold
) VALUES
-- T-Shirt variants (Cream & Indigo)
(1, 1, 'S', 'Vanilla Cream', '#EEEBDA', 'TGW-TEE-001-CRM-S', 18, 5),
(2, 1, 'M', 'Vanilla Cream', '#EEEBDA', 'TGW-TEE-001-CRM-M', 25, 5),
(3, 1, 'L', 'Vanilla Cream', '#EEEBDA', 'TGW-TEE-001-CRM-L', 14, 5),
(4, 1, 'XL', 'Vanilla Cream', '#EEEBDA', 'TGW-TEE-001-CRM-XL', 3, 5), -- Low stock
(5, 1, 'M', 'Midnight Indigo', '#282B4A', 'TGW-TEE-001-IND-M', 20, 5),
(6, 1, 'L', 'Midnight Indigo', '#282B4A', 'TGW-TEE-001-IND-L', 0, 5), -- Out of stock

-- Hoodie variants (Midnight Indigo & Soft Black)
(7, 2, 'M', 'Midnight Indigo', '#282B4A', 'TGW-HOD-002-IND-M', 15, 4),
(8, 2, 'L', 'Midnight Indigo', '#282B4A', 'TGW-HOD-002-IND-L', 12, 4),
(9, 2, 'XL', 'Midnight Indigo', '#282B4A', 'TGW-HOD-002-IND-XL', 2, 4), -- Low stock
(10, 2, 'M', 'Soft Indigo', '#343754', 'TGW-HOD-002-SFT-M', 8, 4),
(11, 2, 'L', 'Soft Indigo', '#343754', 'TGW-HOD-002-SFT-L', 6, 4),

-- Utility Jacket variants
(12, 3, 'S', 'Vanilla Cream & Denim', '#EEEBDA', 'TGW-JAC-003-MIX-S', 7, 3),
(13, 3, 'M', 'Vanilla Cream & Denim', '#EEEBDA', 'TGW-JAC-003-MIX-M', 10, 3),
(14, 3, 'L', 'Vanilla Cream & Denim', '#EEEBDA', 'TGW-JAC-003-MIX-L', 4, 3),

-- Pleated Trousers variants
(15, 4, '30', 'Vanilla Cream', '#EEEBDA', 'TGW-TRS-004-CRM-30', 12, 4),
(16, 4, '32', 'Vanilla Cream', '#EEEBDA', 'TGW-TRS-004-CRM-32', 15, 4),
(17, 4, '34', 'Vanilla Cream', '#EEEBDA', 'TGW-TRS-004-CRM-34', 8, 4),
(18, 4, '32', 'Midnight Indigo', '#20233F', 'TGW-TRS-004-IND-32', 9, 4),

-- Resort Shirt variants
(19, 5, 'M', 'Vanilla Cream', '#EEEBDA', 'TGW-SHT-005-CRM-M', 11, 3),
(20, 5, 'L', 'Vanilla Cream', '#EEEBDA', 'TGW-SHT-005-CRM-L', 9, 3)
ON DUPLICATE KEY UPDATE sku = VALUES(sku);

-- 6. Initial Inventory Audit Transactions
INSERT INTO inventory_transactions (
    variant_id, transaction_type, quantity, previous_stock, new_stock, reason, reference_id, created_by
) VALUES
(1, 'STOCK_IN', 18, 0, 18, 'Initial Inventory Stocking', 'PO-INIT-001', 'admin'),
(2, 'STOCK_IN', 25, 0, 25, 'Initial Inventory Stocking', 'PO-INIT-001', 'admin'),
(3, 'STOCK_IN', 14, 0, 14, 'Initial Inventory Stocking', 'PO-INIT-001', 'admin'),
(4, 'STOCK_IN', 3, 0, 3, 'Initial Inventory Stocking (Low stock sample)', 'PO-INIT-001', 'admin'),
(5, 'STOCK_IN', 20, 0, 20, 'Initial Inventory Stocking', 'PO-INIT-001', 'admin'),
(6, 'STOCK_IN', 5, 0, 5, 'Initial Inventory Stocking', 'PO-INIT-001', 'admin'),
(6, 'STOCK_OUT', 5, 5, 0, 'Sold out at showroom launch', 'ADJ-SHOWROOM-01', 'admin'),
(7, 'STOCK_IN', 15, 0, 15, 'Initial Inventory Stocking', 'PO-INIT-002', 'admin'),
(8, 'STOCK_IN', 12, 0, 12, 'Initial Inventory Stocking', 'PO-INIT-002', 'admin'),
(13, 'STOCK_IN', 10, 0, 10, 'Initial Inventory Stocking', 'PO-INIT-003', 'admin');
