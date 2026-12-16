import { z } from 'zod';
import { optionalSafeHttpUrlSchema } from './url';

export const servizioSchema = z.object({
  id_hub: z.string().uuid('ID Hub non valido'),
  titolo: z.string().min(1, 'Il titolo è obbligatorio').max(150, 'Il titolo non può superare 150 caratteri'),
  categoria: z.string().max(100).nullable().optional(),
  descrizione: z.string().max(1000).nullable().optional(),
  immagine: optionalSafeHttpUrlSchema(500, 'URL immagine non valido (ammessi solo http/https)'),
  codice_a_barre: z.string().max(100).nullable().optional(),
  ordine: z.coerce.number().int().default(0),
  prezzo: z.coerce.number().min(0, 'Il prezzo deve essere maggiore o uguale a 0').default(0),
  prezzo_costo: z.coerce.number().min(0).default(0),
  aliquota_iva: z.coerce.number().min(0).max(100).default(22.00),
  tempo_minuti: z.coerce.number().int().min(1, 'La durata deve essere almeno 1 minuto').default(30),
  richiede_operatore: z.boolean().default(false),
  pubblico: z.boolean().default(true),
  prenotabile: z.boolean().default(false),
  is_active: z.boolean().default(true),
  note: z.string().max(500).nullable().optional(),
  preferito: z.boolean().default(false),
});

export type ServizioInput = z.infer<typeof servizioSchema>;

// Tipo Servizio allineato sia con Zod che con il tipo generato da Supabase/SQL
export interface Servizio {
  id: number;
  id_hub: string;
  titolo: string;
  categoria?: string | null;
  descrizione?: string | null;
  immagine?: string | null;
  codice_a_barre?: string | null;
  ordine?: number;
  prezzo: number;
  prezzo_costo?: number;
  aliquota_iva?: number;
  tempo_minuti?: number;
  richiede_operatore?: boolean | null;
  pubblico?: boolean | null;
  prenotabile?: boolean | null;
  is_active?: boolean | null;
  note?: string | null;
  preferito?: boolean | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}