import { ProfessionistiRepository } from '@/server/repositories/professionisti.repository';
import { professionistaSchema, ProfessionistaInput } from '@/lib/validations/professionisti';
import { StorageService } from '@/server/services/storage.service';

export class ProfessionistiService {
  static async listProfessionisti(hubId: string) {
    return await ProfessionistiRepository.getByHubId(hubId);
  }

  static async listProfessionistiCompact(hubId: string) {
    return await ProfessionistiRepository.getCompactByHubId(hubId);
  }

  static async createProfessionista(input: ProfessionistaInput) {
    const validated = professionistaSchema.parse(input);
    return await ProfessionistiRepository.create(validated);
  }

  static async updateProfessionista(id: number, input: Partial<ProfessionistaInput>, hubId?: string) {
    const cleanedInput = Object.fromEntries(
      Object.entries(input).filter(([, v]) => v !== undefined)
    );
    const validated = professionistaSchema.omit({ id_hub: true }).partial().parse(cleanedInput);
    return await ProfessionistiRepository.update(id, validated, hubId);
  }

  static async updateImmagineProfessionista(id: number, url: string | null, hubId?: string) {
    const formattedUrl = url && url.trim() ? url.trim() : null;
    if (formattedUrl) {
      professionistaSchema.shape.img_url.parse(formattedUrl);
    }
    const existing = await ProfessionistiRepository.getById(id, hubId);
    const updated = await ProfessionistiRepository.updateImmagine(id, formattedUrl, hubId);
    if (existing?.img_url && existing.img_url !== formattedUrl) {
      await StorageService.deleteFile(existing.img_url);
    }
    return updated;
  }

  static async deleteProfessionista(id: number, hubId?: string) {
    const existing = await ProfessionistiRepository.getById(id, hubId);
    if (existing?.img_url) {
      await StorageService.deleteFile(existing.img_url);
    }
    return await ProfessionistiRepository.softDelete(id, hubId);
  }
}