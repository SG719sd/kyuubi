import { z } from 'zod';
import { optionalSafeHttpUrlSchema } from './url';

export const piattoSchema = z.object({
  id_hub: z.string().uuid('ID Hub non valido'),
  titolo: z.string().min(1, 'Il titolo è obbligatorio').max(150, 'Il titolo non può superare 150 caratteri'),
  categoria: z.string().max(100).nullable().optional(),
  descrizione: z.string().max(1000).nullable().optional(),
  ingredienti: z.string().max(1000).nullable().optional(),
  allergeni: z.string().max(500).nullable().optional(),
  prezzo: z.number().min(0).default(0),
  aliquota_iva: z.number().min(0).max(100).default(10.00),
  immagine: optionalSafeHttpUrlSchema(500, 'URL immagine non valido (ammessi solo http/https)'),
  ordine: z.number().int().default(0),
  is_vegetariano: z.boolean().default(false),
  is_vegano: z.boolean().default(false),
  is_gluten_free: z.boolean().default(false),
  is_disponibile: z.boolean().default(true),
  pubblico: z.boolean().default(true),
  prenotabile: z.boolean().default(false),
  is_active: z.boolean().default(true),
  note: z.string().max(500).nullable().optional(),
  preferito: z.boolean().default(false),
});

export type PiattoInput = z.infer<typeof piattoSchema>;

export interface PiattoItem {
  id: number;
  id_hub: string;
  titolo: string;
  categoria?: string | null;
  descrizione?: string | null;
  ingredienti?: string | null;
  allergeni?: string | null;
  prezzo: number;
  aliquota_iva: number;
  immagine?: string | null;
  ordine: number;
  is_vegetariano?: boolean | null;
  is_vegano?: boolean | null;
  is_gluten_free?: boolean | null;
  is_disponibile?: boolean | null;
  pubblico?: boolean | null;
  prenotabile?: boolean | null;
  is_active?: boolean | null;
  note?: string | null;
  preferito?: boolean | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}