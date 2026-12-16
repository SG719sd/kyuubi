import { RubricaRepository } from '@/server/repositories/rubrica.repository';
import { rubricaSchema, RubricaInput } from '@/lib/validations/rubrica';

export class RubricaService {
  static async listContatti(hubId: string, search?: string) {
    return await RubricaRepository.getByHubId(hubId, search);
  }

  static async listContattiPaginated(
    hubId: string,
    options?: {
      search?: string;
      page?: number;
      pageSize?: number;
    }
  ) {
    return await RubricaRepository.getPaginatedByHubId(hubId, options);
  }

  static async listContattiCompact(hubId: string, limit = 40) {
    return await RubricaRepository.getCompactByHubId(hubId, limit);
  }

  static async searchContattiCompact(hubId: string, search?: string, limit = 20) {
    return await RubricaRepository.searchCompactByHubId(hubId, search, limit);
  }

  static async createContatto(input: RubricaInput) {
    const validated = rubricaSchema.parse(input);
    return await RubricaRepository.create(validated);
  }

  static async updateContatto(id: number, input: Partial<RubricaInput>, hubId?: string) {
    const cleanedInput = Object.fromEntries(
      Object.entries(input).filter(([, v]) => v !== undefined)
    );
    const validated = rubricaSchema.omit({ id_hub: true }).partial().parse(cleanedInput);
    return await RubricaRepository.update(id, validated, hubId);
  }

  static async deleteContatto(id: number, hubId?: string) {
    return await RubricaRepository.softDelete(id, hubId);
  }
}