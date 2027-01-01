import { createClient } from '@/utils/supabase/server';
import { ProdottoInput } from '@/lib/validations/prodotti';

export class ProdottiRepository {
  static async getByHubId(hubId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('prodotti')
      .select('*')
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('ordine', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  }

  static async getCatalogLiteByHubId(hubId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('prodotti')
      .select('id, titolo, categoria, brand, prezzo_nuovo, prezzo_listino, tempo_minuti, is_active, prenotabile, preferito, quantita_nuovo, ordine')
      .eq('id_hub', hubId)
      .is('deleted_at', null)
      .order('ordine', { ascending: true })
      .order('titolo', { ascending: true });

    if (error) throw new Error(error.message);
    return data || [];
  }

  static async getById(id: number, hubId?: string) {
    const supabase = await createClient();
    let query = supabase
      .from('prodotti')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null);

    if (hubId) {
      query = query.eq('id_hub', hubId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  static async getPrenotabiliByHubId(hubId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('prodotti')
      .select('*')
      .eq('id_hub', hubId)
      .eq('is_active', true)
      .eq('prenotabile', true)
      .is('deleted_at', null)
      .order('ordine', { ascending: true })
      .order('titolo', { ascending: true });

    if (error) throw new Error(error.message);
    return data;
  }

  static async create(payload: ProdottoInput) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('prodotti')
      .insert([payload])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  static async update(id: number, payload: Partial<ProdottoInput>, hubId?: string) {
    const supabase = await createClient();
    const safePayload = { ...payload } as Record<string, unknown>;
    delete safePayload.id;
    delete safePayload.id_hub;
    delete safePayload.created_at;

    let query = supabase
      .from('prodotti')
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

  static async updateImmagine(id: number, immagineUrl: string | null, hubId?: string) {
    const supabase = await createClient();
    let query = supabase
      .from('prodotti')
      .update({ immagine: immagineUrl, updated_at: new Date().toISOString() })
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
      .from('prodotti')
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