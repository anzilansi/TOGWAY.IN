-- ==============================================================
-- TOGWAY UNISEX — Complete MySQL Database Schema
-- Database Name: togway_unisex
-- ==============================================================

CREATE DATABASE IF NOT EXISTS togway_unisex
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE togway_unisex;

-- 1. Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ROLE_ADMIN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_admin_username (username),
    INDEX idx_admin_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(500),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_cat_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(280) NOT NULL UNIQUE,
    sku VARCHAR(100) NOT NULL UNIQUE,
    description LONGTEXT,
    regular_price DECIMAL(10, 2) NOT NULL,
    sale_price DECIMAL(10, 2),
    category_id BIGINT,
    is_featured BOOLEAN DEFAULT FALSE,
    is_new_arrival BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    images_json LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_prod_slug (slug),
    INDEX idx_prod_sku (sku),
    INDEX idx_prod_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Product Variants Table (Size + Color combinations with individual inventory)
CREATE TABLE IF NOT EXISTS product_variants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    size VARCHAR(20) NOT NULL,
    color VARCHAR(50) NOT NULL,
    color_hex VARCHAR(10) DEFAULT '#282B4A',
    sku VARCHAR(120) NOT NULL UNIQUE,
    stock_quantity INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_variant_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_variant_product (product_id),
    INDEX idx_variant_size_color (product_id, size, color)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Inventory Transactions Table (Full audit log of every stock movement)
CREATE TABLE IF NOT EXISTS inventory_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    variant_id BIGINT NOT NULL,
    transaction_type VARCHAR(30) NOT NULL, -- STOCK_IN, STOCK_OUT, ORDER_DEDUCTION, ORDER_CANCELLED_RESTORE, MANUAL_ADJUSTMENT
    quantity INT NOT NULL,
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,
    reason VARCHAR(255),
    reference_id VARCHAR(100),
    created_by VARCHAR(100) DEFAULT 'system',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_transaction_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE,
    INDEX idx_trans_variant (variant_id),
    INDEX idx_trans_type (transaction_type),
    INDEX idx_trans_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Orders Table (Records WhatsApp order requests & Admin order management)
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_reference VARCHAR(60) NOT NULL UNIQUE,
    customer_name VARCHAR(150),
    customer_phone VARCHAR(30),
    customer_email VARCHAR(150),
    delivery_address TEXT,
    order_notes TEXT,
    subtotal_amount DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    order_status VARCHAR(40) NOT NULL DEFAULT 'PENDING_CONFIRMATION',
    -- Statuses: PENDING_CONFIRMATION, CONFIRMED, PROCESSING, READY_FOR_DISPATCH, SHIPPED, DELIVERED, CANCELLED
    is_stock_deducted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_ref (order_reference),
    INDEX idx_order_status (order_status),
    INDEX idx_order_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Order Items Table (Snapshots product name, variant details, and unit price)
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT,
    variant_id BIGINT,
    product_name VARCHAR(255) NOT NULL,
    size VARCHAR(20) NOT NULL,
    color VARCHAR(50) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_item_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Store Settings Table (Customizable branding, contact, and operational thresholds)
CREATE TABLE IF NOT EXISTS store_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    store_name VARCHAR(150) NOT NULL DEFAULT 'TOGWAY UNISEX',
    logo_url VARCHAR(500),
    phone_number VARCHAR(30) NOT NULL DEFAULT '9037432244',
    whatsapp_number VARCHAR(30) NOT NULL DEFAULT '9037432244',
    whatsapp_country_code VARCHAR(10) NOT NULL DEFAULT '91',
    contact_email VARCHAR(150) NOT NULL DEFAULT 'support@togwayunisex.com',
    store_address TEXT,
    currency_symbol VARCHAR(10) NOT NULL DEFAULT '₹',
    low_stock_threshold INT NOT NULL DEFAULT 5,
    hero_headline VARCHAR(255) DEFAULT 'STYLE THAT MOVES WITH YOU.',
    hero_subtitle VARCHAR(500) DEFAULT 'Discover your everyday style with TOGWAY UNISEX.',
    hero_banner_url VARCHAR(500) DEFAULT '/images/hero_banner.jpg',
    announcement_bar VARCHAR(500) DEFAULT 'Free Shipping across India on orders over ₹1,999 | Use Code: TOGWAY10',
    primary_color VARCHAR(20) DEFAULT '#282B4A',
    secondary_color VARCHAR(20) DEFAULT '#EEEBDA',
    instagram_url VARCHAR(255) DEFAULT 'https://instagram.com/togwayunisex',
    facebook_url VARCHAR(255) DEFAULT 'https://facebook.com/togwayunisex',
    delivery_info TEXT,
    return_policy TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
