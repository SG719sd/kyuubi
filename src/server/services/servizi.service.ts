import { ServiziRepository } from '@/server/repositories/servizi.repository';
import { servizioSchema, ServizioInput } from '@/lib/validations/servizi';
import { StorageService } from '@/server/services/storage.service';

export class ServiziService {
  static async listServizi(hubId: string) {
    return await ServiziRepository.getByHubId(hubId);
  }

  static async listServiziLite(hubId: string) {
    return await ServiziRepository.getCatalogLiteByHubId(hubId);
  }

  static async listPrenotabili(hubId: string) {
    return await ServiziRepository.getPrenotabiliByHubId(hubId);
  }

  static async getServizioById(id: number, hubId?: string) {
    return await ServiziRepository.getById(id, hubId);
  }

  static async createServizio(input: ServizioInput) {
    const { immagine, ...rest } = input;
    const validated = servizioSchema.parse({ ...rest, immagine: null });
    return await ServiziRepository.create({ ...validated, immagine: immagine || null });
  }

  static async updateServizio(id: number, input: Partial<ServizioInput>, hubId?: string) {
    const cleanedInput = Object.fromEntries(
      Object.entries(input).filter(([, v]) => v !== undefined)
    );
    const validated = servizioSchema.omit({ id_hub: true }).partial().parse(cleanedInput);
    return await ServiziRepository.update(id, validated, hubId);
  }

  static async updateImmagineServizio(id: number, url: string | null, hubId?: string) {
    const formattedUrl = url && url.trim() ? url.trim() : null;
    if (formattedUrl) {
      servizioSchema.shape.immagine.parse(formattedUrl);
    }
    const existing = await ServiziRepository.getById(id, hubId);
    const updated = await ServiziRepository.updateImmagine(id, formattedUrl, hubId);
    if (existing?.immagine && existing.immagine !== formattedUrl) {
      StorageService.cleanupOldMedia(existing.immagine, formattedUrl);
    }
    return updated;
  }

  static async deleteServizio(id: number, hubId?: string) {
    const existing = await ServiziRepository.getById(id, hubId);
    if (existing?.immagine) {
      StorageService.cleanupOldMedia(existing.immagine);
    }
    return await ServiziRepository.softDelete(id, hubId);
  }

}