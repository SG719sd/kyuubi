import { ProdottiRepository } from '@/server/repositories/prodotti.repository';
import { prodottoSchema, ProdottoInput } from '@/lib/validations/prodotti';
import { StorageService } from '@/server/services/storage.service';

export class ProdottiService {
  static async listProdotti(hubId: string) {
    return await ProdottiRepository.getByHubId(hubId);
  }

  static async listProdottiLite(hubId: string) {
    return await ProdottiRepository.getCatalogLiteByHubId(hubId);
  }

  static async listPrenotabili(hubId: string) {
    return await ProdottiRepository.getPrenotabiliByHubId(hubId);
  }

  static async getProdottoById(id: number, hubId?: string) {
    return await ProdottiRepository.getById(id, hubId);
  }

  static async createProdotto(input: ProdottoInput) {
    const { immagine, ...rest } = input;
    const validated = prodottoSchema.parse({ ...rest, immagine: null });
    return await ProdottiRepository.create({ ...validated, immagine: immagine || null });
  }

  static async updateProdotto(id: number, input: Partial<ProdottoInput>, hubId?: string) {
    const cleanedInput = Object.fromEntries(
      Object.entries(input).filter(([, v]) => v !== undefined)
    );
    const validated = prodottoSchema.omit({ id_hub: true }).partial().parse(cleanedInput);
    return await ProdottiRepository.update(id, validated, hubId);
  }

  static async updateImmagineProdotto(id: number, url: string | null, hubId?: string) {
    const formattedUrl = url && url.trim() ? url.trim() : null;
    if (formattedUrl) {
      prodottoSchema.shape.immagine.parse(formattedUrl);
    }
    const existing = await ProdottiRepository.getById(id, hubId);
    const updated = await ProdottiRepository.updateImmagine(id, formattedUrl, hubId);
    if (existing?.immagine && existing.immagine !== formattedUrl) {
      StorageService.cleanupOldMedia(existing.immagine, formattedUrl);
    }
    return updated;
  }

  static async deleteProdotto(id: number, hubId?: string) {
    const existing = await ProdottiRepository.getById(id, hubId);
    if (existing?.immagine) {
      StorageService.cleanupOldMedia(existing.immagine);
    }
    return await ProdottiRepository.softDelete(id, hubId);
  }

}