# TOGWAY UNISEX — Full-Stack Clothing Store Website

A modern, responsive e-commerce web platform and inventory management system designed for **TOGWAY UNISEX**, an Indian unisex clothing brand. Customers browse structured streetwear, oversized tees, heavyweight hoodies, and outerwear, placing orders directly through an automated WhatsApp messaging workflow. Store administrators have access to a secure management console to handle products, size/color variant stock-ins/stock-outs, order confirmation, and store settings.

---

## 🎨 1. Brand Identity & Color System

The aesthetic uses the brand color palette inspired by contemporary premium streetwear:

| Color Name | Hex Code | Purpose |
|---|---|---|
| **Midnight Indigo** | `#282B4A` | Main brand surface, cards, header |
| **Vanilla Cream** | `#EEEBDA` | Brand accent, active tabs, buttons |
| **Dark Indigo** | `#20233F` | Deep page background |
| **Soft Indigo** | `#343754` | Table headers, secondary surfaces |
| **Muted Lavender** | `#A5A7CB` | Secondary text, borders, labels |
| **Main Body Text** | `#E3E0D1` | Paragraphs and body typography |
| **WhatsApp Green** | `#25D366` | Order action buttons & WhatsApp links |

---

## 🛠️ 2. Technology Stack

- **Frontend:**
  - React 18, Vite 5, React Router v6
  - Lucide React icons
  - Native CSS Variables conforming to brand design tokens
  - Fetch API client with automatic JWT token management
- **Backend:**
  - Java 21, Spring Boot 3.3.4
  - Spring Web, Spring Data JPA, Spring Security with JWT
  - Jakarta Bean Validation
- **Database:**
  - Dual-mode support:
    - **Development/Instant Zero-Dependency:** Persistent H2 database in MySQL compatibility mode (`./data/togwaydb`)
    - **Production:** MySQL 8+ database (scripts provided in `database/schema.sql` and `database/seed_data.sql`)

---

## 📱 3. WhatsApp Ordering Flow

To provide customer trust and eliminate fake order placements:
1. Customers customize their fit by choosing **Size**, **Color**, and **Quantity** (quantities are strictly checked against variant stock).
2. Clicking **"Order Now"** or **"Send Order on WhatsApp"** in the cart:
   - Records an order in the database with status `PENDING_CONFIRMATION` (stock is **NOT** deducted yet).
   - Generates an encoded WhatsApp message:
     ```
     Hello TOGWAY UNISEX!

     I would like to order the following product:

     Product: Heavyweight Oversized Unisex Tee
     Product ID: TGW-TEE-001
     Size: L
     Color: Vanilla Cream
     Quantity: 2
     Unit Price: ₹899
     Total: ₹1,798

     Please confirm availability and delivery details.
     ```
   - Opens WhatsApp (`https://wa.me/919037432244`) with prefilled details.
   - Clarifies to the customer that order confirmation requires sending the message.
3. The store administrator reviews the order in `/admin/orders`, clicks **"Confirm & Commit Stock"**, which deducts the variant stock in a database transaction.
4. If an order is cancelled after confirmation, stock is automatically and safely restored to inventory **exactly once**.

---

## 🔐 4. Admin Portal & Default Credentials

Protected administrative routes:
- `/admin/login` — Secure BCrypt JWT authentication
- `/admin/dashboard` — Live metric cards, inventory health, recent order inquiries
- `/admin/products` — Full CRUD for products, size/color variant combinations, prices, badges
- `/admin/categories` — Clothing category organization, slug generation, display order
- `/admin/orders` — Order status management, WhatsApp customer chat, stock deduction/restoration
- `/admin/inventory` — Stock-In (receiving), Stock-Out (damage write-offs), low-stock alerts, audit history
- `/admin/settings` — Live update of store name, banner, WhatsApp number, brand colors, contact info

### Default Admin Account:
- **Username:** `admin` (or `admin@togway.com`)
- **Password:** `Admin@Togway2026!`

*(Created automatically on initial launch by `DataInitializerService`).*

---

## 🚀 5. Quick Start Instructions

### Prerequisites:
- **Java 21** & **Maven 3.8+**
- **Node.js 18+** & **npm**

### Step 1: Run the Backend
```bash
cd backend
mvn spring-boot:run
```
The Spring Boot backend will start on `http://localhost:8080`.
Initial products, categories, store settings, and the default admin user will be automatically seeded into `./backend/data/togwaydb`.

### Step 2: Run the Frontend
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
The Vite development server will start on `http://localhost:5173`.
All `/api/*` calls are automatically proxied to `http://localhost:8080`.

### Step 3: Access the Application
- Customer Store: [http://localhost:5173/](http://localhost:5173/)
- Admin Login: [http://localhost:5173/admin/login](http://localhost:5173/admin/login)
- H2 Database Web Console (Optional): [http://localhost:8080/h2-console](http://localhost:8080/h2-console) (JDBC URL: `jdbc:h2:file:./data/togwaydb;MODE=MySQL;DATABASE_TO_LOWER=TRUE`, User: `sa`, Password: empty)

---

## 🧪 6. Automated Testing

### Backend Tests:
Execute the full test suite covering inventory transactions, negative stock protection, order confirmation, stock restoration, and admin authentication:
```bash
cd backend
mvn test
```

### Frontend Production Build:
Verify module resolution, JSX syntax, and bundle compilation:
```bash
cd frontend
npm run build
```

---

## 🗄️ 7. MySQL Production Configuration (Optional)

To switch from embedded H2 to MySQL:
1. Execute `database/schema.sql` and `database/seed_data.sql` in MySQL.
2. In `backend/src/main/resources/application.properties` or via environment variables:
   ```properties
   spring.profiles.active=mysql
   DB_URL=jdbc:mysql://localhost:3306/togway_unisex?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
   DB_USERNAME=root
   DB_PASSWORD=your_password
   ```

---

## 📞 Store Contact Reference
- **Brand:** TOGWAY UNISEX
- **Hotline / WhatsApp:** `+91 9037432244`
- **Email:** `support@togwayunisex.com`
- **Location:** TOGWAY Studio & Flagship, MG Road, Ernakulam, Kerala 682016, India

