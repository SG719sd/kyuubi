import { HubInfoRepository } from '../repositories/hub-info.repository';
import { StorageService } from './storage.service';
import { isSafeHttpUrl } from '@/lib/validations/url';
import {
  UpdateHubGeneralInput,
  UpdateHubBillingInput,
  UpdateHubStyleSettingsInput,
  updateHubStyleSettingsSchema,
  updateHubGeneralSchema,
  updateHubBillingSchema,
} from '@/lib/validations/hub-info';

export class HubInfoService {
  static async getHubFullInfo(slug: string) {
    const data = await HubInfoRepository.getHubDataBySlug(slug);
    if (!data) throw new Error('Hub non trovato');
    return data;
  }

  static async updateGeneralInfo(hubId: string, input: UpdateHubGeneralInput) {
    const validated = updateHubGeneralSchema.parse(input);
    return await HubInfoRepository.updateHub(hubId, {
      ...validated,
      categoria: validated.categoria?.trim() || 'nc',
      sottocategoria: validated.sottocategoria?.trim() || 'default',
      note: validated.note?.trim() || null,
    });
  }

  static async updateBillingInfo(hubId: string, input: UpdateHubBillingInput) {
    const validated = updateHubBillingSchema.parse(input);
    return await HubInfoRepository.upsertBillingInfo(hubId, validated);
  }

  static async updateStyleSettings(hubId: string, input: UpdateHubStyleSettingsInput) {
    const validated = updateHubStyleSettingsSchema.parse(input);
    const styleVal = validated.style || validated.type || 'default';
    const isCardPlan = validated.piano === 'card';
    return await HubInfoRepository.updateHub(hubId, {
      has_products: isCardPlan ? false : validated.has_products,
      has_dishes: isCardPlan ? false : validated.has_dishes,
      has_services: isCardPlan ? false : validated.has_services,
      has_booking: isCardPlan ? false : validated.has_booking,
      is_visible: validated.is_visible,
      style: styleVal,
      palette: validated.palette,
      ...(validated.piano !== undefined ? { piano: validated.piano } : {}),
    });
  }

  static async updateLogo(hubId: string, logoUrl: string | null) {
    const formattedUrl = logoUrl && logoUrl.trim() ? logoUrl.trim() : null;
    if (formattedUrl && !isSafeHttpUrl(formattedUrl)) {
      throw new Error('URL logo non valido (ammessi solo http/https)');
    }
    const hub = await HubInfoRepository.getHubById(hubId);
    const updated = await HubInfoRepository.updateHub(hubId, { logo_url: formattedUrl });
    if (hub?.logo_url && hub.logo_url !== formattedUrl) {
      StorageService.cleanupOldMedia(hub.logo_url, formattedUrl);
    }
    return updated;
  }

  static async updateBanner(hubId: string, bannerUrl: string | null) {
    const formattedUrl = bannerUrl && bannerUrl.trim() ? bannerUrl.trim() : null;
    if (formattedUrl && !isSafeHttpUrl(formattedUrl)) {
      throw new Error('URL banner non valido (ammessi solo http/https)');
    }
    const hub = await HubInfoRepository.getHubById(hubId);
    const updated = await HubInfoRepository.updateHub(hubId, { banner_url: formattedUrl });
    if (hub?.banner_url && hub.banner_url !== formattedUrl) {
      StorageService.cleanupOldMedia(hub.banner_url, formattedUrl);
    }
    return updated;
  }
}
