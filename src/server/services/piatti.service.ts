import { PiattiRepository } from '@/server/repositories/piatti.repository';
import { piattoSchema, PiattoInput } from '@/lib/validations/piatti';
import { StorageService } from '@/server/services/storage.service';

export class PiattiService {
  static async listPiatti(hubId: string) {
    return await PiattiRepository.getByHubId(hubId);
  }

  static async listPiattiLite(hubId: string) {
    return await PiattiRepository.getCatalogLiteByHubId(hubId);
  }

  static async listPrenotabili(hubId: string) {
    return await PiattiRepository.getPrenotabiliByHubId(hubId);
  }

  static async getPiattoById(id: number, hubId?: string) {
    return await PiattiRepository.getById(id, hubId);
  }

  static async createPiatto(input: PiattoInput) {
    const { immagine, ...rest } = input;
    const validated = piattoSchema.parse({ ...rest, immagine: null });
    return await PiattiRepository.create({ ...validated, immagine: immagine || null });
  }

  static async updatePiatto(id: number, input: Partial<PiattoInput>, hubId?: string) {
    const cleanedInput = Object.fromEntries(
      Object.entries(input).filter(([, v]) => v !== undefined)
    );
    const validated = piattoSchema.omit({ id_hub: true }).partial().parse(cleanedInput);
    return await PiattiRepository.update(id, validated, hubId);
  }

  static async updateImmaginePiatto(id: number, url: string | null, hubId?: string) {
    const formattedUrl = url && url.trim() ? url.trim() : null;
    if (formattedUrl) {
      piattoSchema.shape.immagine.parse(formattedUrl);
    }
    const existing = await PiattiRepository.getById(id, hubId);
    const updated = await PiattiRepository.updateImmagine(id, formattedUrl, hubId);
    if (existing?.immagine && existing.immagine !== formattedUrl) {
      StorageService.cleanupOldMedia(existing.immagine, formattedUrl);
    }
    return updated;
  }

  static async deletePiatto(id: number, hubId?: string) {
    const existing = await PiattiRepository.getById(id, hubId);
    if (existing?.immagine) {
      StorageService.cleanupOldMedia(existing.immagine);
    }
    return await PiattiRepository.softDelete(id, hubId);
  }

}