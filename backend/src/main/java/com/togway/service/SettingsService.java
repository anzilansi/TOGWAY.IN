package com.togway.service;

import com.togway.dto.StoreSettingsDto;
import com.togway.entity.StoreSettings;
import com.togway.repository.StoreSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {

    private final StoreSettingsRepository storeSettingsRepository;

    public SettingsService(StoreSettingsRepository storeSettingsRepository) {
        this.storeSettingsRepository = storeSettingsRepository;
    }

    public StoreSettingsDto getSettings() {
        StoreSettings settings = storeSettingsRepository.findFirstByOrderByIdAsc()
                .orElseGet(this::createDefaultSettings);
        return toDto(settings);
    }

    @Transactional
    public StoreSettingsDto updateSettings(StoreSettingsDto dto) {
        StoreSettings settings = storeSettingsRepository.findFirstByOrderByIdAsc()
                .orElseGet(this::createDefaultSettings);

        settings.setStoreName(dto.getStoreName());
        settings.setLogoUrl(dto.getLogoUrl());
        settings.setPhoneNumber(dto.getPhoneNumber());
        settings.setWhatsappNumber(dto.getWhatsappNumber());
        if (dto.getWhatsappCountryCode() != null) settings.setWhatsappCountryCode(dto.getWhatsappCountryCode());
        settings.setContactEmail(dto.getContactEmail());
        settings.setStoreAddress(dto.getStoreAddress());
        settings.setCurrencySymbol(dto.getCurrencySymbol());
        settings.setLowStockThreshold(dto.getLowStockThreshold());
        settings.setHeroHeadline(dto.getHeroHeadline());
        settings.setHeroSubtitle(dto.getHeroSubtitle());
        settings.setHeroBannerUrl(dto.getHeroBannerUrl());
        settings.setSecondaryBannerUrl(dto.getSecondaryBannerUrl());
        settings.setTertiaryBannerUrl(dto.getTertiaryBannerUrl());
        settings.setPromoHeadline(dto.getPromoHeadline());
        settings.setPromoSubtitle(dto.getPromoSubtitle());
        settings.setPromoBannerUrl(dto.getPromoBannerUrl());
        settings.setAnnouncementBar(dto.getAnnouncementBar());
        settings.setPrimaryColor(dto.getPrimaryColor());
        settings.setSecondaryColor(dto.getSecondaryColor());
        settings.setInstagramUrl(dto.getInstagramUrl());
        settings.setFacebookUrl(dto.getFacebookUrl());
        settings.setDeliveryInfo(dto.getDeliveryInfo());
        settings.setReturnPolicy(dto.getReturnPolicy());

        StoreSettings saved = storeSettingsRepository.save(settings);
        return toDto(saved);
    }

    private StoreSettings createDefaultSettings() {
        StoreSettings settings = new StoreSettings();
        return storeSettingsRepository.save(settings);
    }

    public StoreSettingsDto toDto(StoreSettings s) {
        StoreSettingsDto dto = new StoreSettingsDto();
        dto.setId(s.getId());
        dto.setStoreName(s.getStoreName());
        dto.setLogoUrl(s.getLogoUrl());
        dto.setPhoneNumber(s.getPhoneNumber());
        dto.setWhatsappNumber(s.getWhatsappNumber());
        dto.setWhatsappCountryCode(s.getWhatsappCountryCode());
        dto.setContactEmail(s.getContactEmail());
        dto.setStoreAddress(s.getStoreAddress());
        dto.setCurrencySymbol(s.getCurrencySymbol());
        dto.setLowStockThreshold(s.getLowStockThreshold());
        dto.setHeroHeadline(s.getHeroHeadline());
        dto.setHeroSubtitle(s.getHeroSubtitle());
        dto.setHeroBannerUrl(s.getHeroBannerUrl());
        dto.setSecondaryBannerUrl(s.getSecondaryBannerUrl());
        dto.setTertiaryBannerUrl(s.getTertiaryBannerUrl());
        dto.setPromoHeadline(s.getPromoHeadline());
        dto.setPromoSubtitle(s.getPromoSubtitle());
        dto.setPromoBannerUrl(s.getPromoBannerUrl());
        dto.setAnnouncementBar(s.getAnnouncementBar());
        dto.setPrimaryColor(s.getPrimaryColor());
        dto.setSecondaryColor(s.getSecondaryColor());
        dto.setInstagramUrl(s.getInstagramUrl());
        dto.setFacebookUrl(s.getFacebookUrl());
        dto.setDeliveryInfo(s.getDeliveryInfo());
        dto.setReturnPolicy(s.getReturnPolicy());
        return dto;
    }
}
