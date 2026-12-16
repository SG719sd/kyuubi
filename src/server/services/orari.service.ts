import { OrariRepository } from '@/server/repositories/orari.repository';
import {
  orarioLavoroBaseSchema,
  orarioLavoroSchema,
  OrarioLavoroInput,
} from '@/lib/validations/orari';

export class OrariService {
  static async listOrari(hubId: string, idProfessionista?: number | null) {
    return await OrariRepository.getByHubId(hubId, idProfessionista);
  }

  static async createOrario(input: OrarioLavoroInput) {
    const validated = orarioLavoroSchema.parse(input);
    return await OrariRepository.create(validated);
  }

  static async updateOrario(id: number, input: Partial<OrarioLavoroInput>, hubId?: string) {
    const cleanedInput = Object.fromEntries(
      Object.entries(input).filter(([, v]) => v !== undefined)
    );
    const validated = orarioLavoroBaseSchema.omit({ id_hub: true }).partial().parse(cleanedInput);
    return await OrariRepository.update(id, validated, hubId);
  }

  static async deleteOrario(id: number, hubId?: string) {
    return await OrariRepository.delete(id, hubId);
  }
}