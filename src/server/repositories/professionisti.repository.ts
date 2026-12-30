import { createClient } from '@/utils/supabase/server';
import { ProfessionistaInput } from '@/lib/validations/professionisti';

export class ProfessionistiRepository {
  static async getByHubId(hubId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('professionisti')
      .select('*')
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  }

  static async getCompactByHubId(hubId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('professionisti')
      .select('id, id_hub, id_user, nome, ruolo, colore, admin, is_active, is_visible')
      .eq('id_hub', hubId)
      .eq('is_visible', true)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  }

  static async getById(id: number, hubId?: string) {
    const supabase = await createClient();
    let query = supabase
      .from('professionisti')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null);

    if (hubId) {
      query = query.eq('id_hub', hubId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) return null;
    return data;
  }

  static async updateImmagine(id: number, immagineUrl: string | null, hubId?: string) {
    const supabase = await createClient();
    let query = supabase
      .from('professionisti')
      .update({ img_url: immagineUrl, updated_at: new Date().toISOString() })
      .eq('id', id)
      .is('deleted_at', null);

    if (hubId) {
      query = query.eq('id_hub', hubId);
    }

    const { data, error } = await query.select().single();

    if (error) throw new Error(error.message);
    return data;
  }

  static async create(payload: ProfessionistaInput) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('professionisti')
      .insert([payload])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  static async update(id: number, payload: Partial<ProfessionistaInput>, hubId?: string) {
    const supabase = await createClient();
    const safePayload = { ...payload } as Record<string, unknown>;
    delete safePayload.id;
    delete safePayload.id_hub;
    delete safePayload.created_at;

    let query = supabase
      .from('professionisti')
      .update({
        ...safePayload,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .is('deleted_at', null);

    if (hubId) {
      query = query.eq('id_hub', hubId);
    }

    const { data, error } = await query.select().single();

    if (error) throw new Error(error.message);
    return data;
  }

  static async softDelete(id: number, hubId?: string) {
    const supabase = await createClient();
    let query = supabase
      .from('professionisti')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)
      .is('deleted_at', null);

    if (hubId) {
      query = query.eq('id_hub', hubId);
    }

    const { error } = await query;

    if (error) throw new Error(error.message);
    return true;
  }
}