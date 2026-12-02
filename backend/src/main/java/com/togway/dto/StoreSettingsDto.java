package com.togway.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class StoreSettingsDto {

    private Long id;

    @NotBlank(message = "Store name is required")
    private String storeName;

    private String logoUrl;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    @NotBlank(message = "WhatsApp number is required")
    private String whatsappNumber;

    private String whatsappCountryCode = "91";
    private String contactEmail;
    private String storeAddress;
    private String currencySymbol = "₹";

    @NotNull(message = "Low stock threshold is required")
    private Integer lowStockThreshold = 5;

    private String heroHeadline;
    private String heroSubtitle;
    private String heroBannerUrl;
    private String secondaryBannerUrl;
    private String tertiaryBannerUrl;
    private String promoHeadline;
    private String promoSubtitle;
    private String promoBannerUrl;
    private String announcementBar;
    private String primaryColor = "#282B4A";
    private String secondaryColor = "#EEEBDA";
    private String instagramUrl;
    private String facebookUrl;
    private String deliveryInfo;
    private String returnPolicy;

    public StoreSettingsDto() {}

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
}
