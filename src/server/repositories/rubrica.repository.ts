import { createClient } from '@/utils/supabase/server';
import { RubricaInput } from '@/lib/validations/rubrica';

function sanitizeSearchTerm(raw?: string): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/[,()%*\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface RubricaPaginatedResult {
  items: any[];
  total: number;
  page: number;
  pageSize: number;
}

export class RubricaRepository {
  static async getByHubId(hubId: string, search?: string) {
    const supabase = await createClient();

    let query = supabase
      .from('rubrica')
      .select('*')
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('nome', { ascending: true })
      .order('id', { ascending: true });

    const term = sanitizeSearchTerm(search);
    if (term) {
      const cleanSearch = `%${term}%`;
      query = query.or(
        `nome.ilike.${cleanSearch},cognome.ilike.${cleanSearch},telefono.ilike.${cleanSearch},email.ilike.${cleanSearch}`
      );
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);
    return data || [];
  }

  static async getPaginatedByHubId(
    hubId: string,
    options?: {
      search?: string;
      page?: number;
      pageSize?: number;
    }
  ): Promise<RubricaPaginatedResult> {
    const supabase = await createClient();
    const safePageSize = Math.min(Math.max(Number(options?.pageSize) || 12, 6), 48);
    const safePage = Math.max(Number(options?.page) || 1, 1);
    const from = (safePage - 1) * safePageSize;
    const to = from + safePageSize - 1;

    let query = supabase
      .from('rubrica')
      .select(
        'id, id_hub, id_user, nome, cognome, telefono, email, indirizzo, note, is_active, created_at',
        { count: 'exact' }
      )
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('nome', { ascending: true })
      .order('id', { ascending: true });

    const term = sanitizeSearchTerm(options?.search);
    if (term) {
      const cleanSearch = `%${term}%`;
      query = query.or(
        `nome.ilike.${cleanSearch},cognome.ilike.${cleanSearch},telefono.ilike.${cleanSearch},email.ilike.${cleanSearch}`
      );
    }

    const { data, count, error } = await query.range(from, to);

    if (error) throw new Error(error.message);
    return {
      items: data || [],
      total: count || 0,
      page: safePage,
      pageSize: safePageSize,
    };
  }

  static async getCompactByHubId(hubId: string, limit = 40) {
    const supabase = await createClient();
    const safeLimit = Math.min(Math.max(Number(limit) || 40, 1), 200);
    const { data, error } = await supabase
      .from('rubrica')
      .select('id, id_user, nome, cognome, telefono, email')
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('nome', { ascending: true })
      .order('id', { ascending: true })
      .limit(safeLimit);

    if (error) throw new Error(error.message);
    return data || [];
  }

  static async searchCompactByHubId(hubId: string, search?: string, limit = 20) {
    const supabase = await createClient();
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 50);

    let query = supabase
      .from('rubrica')
      .select('id, id_user, nome, cognome, telefono, email')
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('nome', { ascending: true })
      .order('id', { ascending: true })
      .limit(safeLimit);

    const term = sanitizeSearchTerm(search);
    if (term) {
      const cleanSearch = `%${term}%`;
      query = query.or(
        `nome.ilike.${cleanSearch},cognome.ilike.${cleanSearch},telefono.ilike.${cleanSearch},email.ilike.${cleanSearch}`
      );
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }

  static async getById(id: number, hubId?: string) {
    const numId = Number(id);
    const supabase = await createClient();

    let query = supabase
      .from('rubrica')
      .select('*')
      .eq('id', numId)
      .is('deleted_at', null);

    if (hubId) {
      query = query.eq('id_hub', hubId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  static async create(payload: RubricaInput) {
    const supabase = await createClient();
    const insertPayload = {
      ...payload,
      email: payload.email || null,
      id_user: payload.id_user || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('rubrica')
      .insert(insertPayload)
      .select()
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  static async update(id: number, payload: Partial<RubricaInput>, hubId?: string) {
    const numId = Number(id);
    const supabase = await createClient();

    // Rimuoviamo campi immutabili
    const updateFields = { ...(payload as Record<string, any>) };
    delete updateFields.id;
    delete updateFields.id_hub;
    delete updateFields.created_at;

    const updatePayload = {
      ...updateFields,
      ...(payload.email !== undefined ? { email: payload.email || null } : {}),
      ...(payload.id_user !== undefined ? { id_user: payload.id_user || null } : {}),
      updated_at: new Date().toISOString(),
    };

    let query = supabase
      .from('rubrica')
      .update(updatePayload)
      .eq('id', numId);

    if (hubId) {
      query = query.eq('id_hub', hubId);
    }

    const { data: updatedRows, error } = await query.select();

    if (error) throw new Error(error.message);
    return updatedRows && updatedRows.length > 0 ? updatedRows[0] : null;
  }

  static async softDelete(id: number, hubId?: string) {
    const numId = Number(id);
    const supabase = await createClient();

    let query = supabase
      .from('rubrica')
      .update({
        deleted_at: new Date().toISOString(),
        is_active: false,
      })
      .eq('id', numId);

    if (hubId) {
      query = query.eq('id_hub', hubId);
    }

    const { error } = await query;

    if (error) throw new Error(error.message);
    return true;
  }
}