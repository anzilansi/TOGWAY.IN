package com.togway.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "store_settings")
public class StoreSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "store_name", nullable = false, length = 150)
    private String storeName = "TOGWAY UNISEX";

    @Column(name = "logo_url", length = 500)
    private String logoUrl = "";

    @Column(name = "phone_number", nullable = false, length = 30)
    private String phoneNumber = "9037432244";

    @Column(name = "whatsapp_number", nullable = false, length = 30)
    private String whatsappNumber = "9037432244";

    @Column(name = "whatsapp_country_code", nullable = false, length = 10)
    private String whatsappCountryCode = "91";

    @Column(name = "contact_email", nullable = false, length = 150)
    private String contactEmail = "shereefmohmd2001@gmail.com";

    @Column(name = "store_address", columnDefinition = "TEXT")
    private String storeAddress = "TOGWAY Studio & Flagship, Fashion Boulevard, MG Road, Ernakulam, Kerala 682016, India";

    @Column(name = "currency_symbol", nullable = false, length = 10)
    private String currencySymbol = "₹";

    @Column(name = "low_stock_threshold", nullable = false)
    private Integer lowStockThreshold = 5;

    @Column(name = "hero_headline", length = 255)
    private String heroHeadline = "STYLE THAT MOVES WITH YOU.";

    @Column(name = "hero_subtitle", length = 500)
    private String heroSubtitle = "Discover your everyday style with TOGWAY UNISEX.";

    @Column(name = "hero_banner_url", length = 500)
    private String heroBannerUrl = "/images/hero_banner.jpg";

    @Column(name = "secondary_banner_url", length = 500)
    private String secondaryBannerUrl = "/images/oversized_tshirt.jpg";

    @Column(name = "tertiary_banner_url", length = 500)
    private String tertiaryBannerUrl = "/images/streetwear_hoodie.jpg";

    @Column(name = "promo_headline", length = 255)
    private String promoHeadline = "EXCLUSIVE WHATSAPP PRIVILEGE";

    @Column(name = "promo_subtitle", length = 500)
    private String promoSubtitle = "Get instant sizing recommendations, measurements, and reserved stock directly from our store stylist.";

    @Column(name = "promo_banner_url", length = 500)
    private String promoBannerUrl = "/images/unisex_jacket.jpg";

    @Column(name = "announcement_bar", length = 500)
    private String announcementBar = "Free Shipping across India on orders over ₹1,999 | Use Code: TOGWAY10";

    @Column(name = "primary_color", length = 20)
    private String primaryColor = "#282B4A";

    @Column(name = "secondary_color", length = 20)
    private String secondaryColor = "#EEEBDA";

    @Column(name = "instagram_url", length = 255)
    private String instagramUrl = "https://instagram.com/togwayunisex";

    @Column(name = "facebook_url", length = 255)
    private String facebookUrl = "https://facebook.com/togwayunisex";

    @Column(name = "delivery_info", columnDefinition = "TEXT")
    private String deliveryInfo = "Standard express delivery across India in 3-5 business days. Safe, contactless shipping.";

    @Column(name = "return_policy", columnDefinition = "TEXT")
    private String returnPolicy = "7-day easy exchange for size and fit in unworn condition with tags intact.";

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public StoreSettings() {}

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getStoreName() { return storeName; }
    public void setStoreName(String storeName) { this.storeName = storeName; }

    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getWhatsappNumber() { return whatsappNumber; }
    public void setWhatsappNumber(String whatsappNumber) { this.whatsappNumber = whatsappNumber; }

    public String getWhatsappCountryCode() { return whatsappCountryCode; }
    public void setWhatsappCountryCode(String whatsappCountryCode) { this.whatsappCountryCode = whatsappCountryCode; }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public String getStoreAddress() { return storeAddress; }
    public void setStoreAddress(String storeAddress) { this.storeAddress = storeAddress; }

    public String getCurrencySymbol() { return currencySymbol; }
    public void setCurrencySymbol(String currencySymbol) { this.currencySymbol = currencySymbol; }

    public Integer getLowStockThreshold() { return lowStockThreshold; }
    public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }

    public String getHeroHeadline() { return heroHeadline; }
    public void setHeroHeadline(String heroHeadline) { this.heroHeadline = heroHeadline; }

    public String getHeroSubtitle() { return heroSubtitle; }
    public void setHeroSubtitle(String heroSubtitle) { this.heroSubtitle = heroSubtitle; }

    public String getHeroBannerUrl() { return heroBannerUrl; }
    public void setHeroBannerUrl(String heroBannerUrl) { this.heroBannerUrl = heroBannerUrl; }

    public String getSecondaryBannerUrl() { return secondaryBannerUrl; }
    public void setSecondaryBannerUrl(String secondaryBannerUrl) { this.secondaryBannerUrl = secondaryBannerUrl; }

    public String getTertiaryBannerUrl() { return tertiaryBannerUrl; }
    public void setTertiaryBannerUrl(String tertiaryBannerUrl) { this.tertiaryBannerUrl = tertiaryBannerUrl; }

    public String getPromoHeadline() { return promoHeadline; }
    public void setPromoHeadline(String promoHeadline) { this.promoHeadline = promoHeadline; }

    public String getPromoSubtitle() { return promoSubtitle; }
    public void setPromoSubtitle(String promoSubtitle) { this.promoSubtitle = promoSubtitle; }

    public String getPromoBannerUrl() { return promoBannerUrl; }
    public void setPromoBannerUrl(String promoBannerUrl) { this.promoBannerUrl = promoBannerUrl; }

    public String getAnnouncementBar() { return announcementBar; }
    public void setAnnouncementBar(String announcementBar) { this.announcementBar = announcementBar; }

    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }

    public String getSecondaryColor() { return secondaryColor; }
    public void setSecondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; }

    public String getInstagramUrl() { return instagramUrl; }
    public void setInstagramUrl(String instagramUrl) { this.instagramUrl = instagramUrl; }

    public String getFacebookUrl() { return facebookUrl; }
    public void setFacebookUrl(String facebookUrl) { this.facebookUrl = facebookUrl; }

    public String getDeliveryInfo() { return deliveryInfo; }
    public void setDeliveryInfo(String deliveryInfo) { this.deliveryInfo = deliveryInfo; }

    public String getReturnPolicy() { return returnPolicy; }
    public void setReturnPolicy(String returnPolicy) { this.returnPolicy = returnPolicy; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
