import { z } from 'zod';
import { optionalSafeHttpUrlSchema } from './url';

export const professionistaSchema = z.object({
  id_hub: z.string().uuid('ID Hub non valido'),
  id_user: z
    .union([z.string().uuid('ID User non valido'), z.literal(''), z.null()])
    .optional()
    .nullable()
    .transform((v) => (v && typeof v === 'string' && v.trim() !== '' ? v.trim() : null)),
  nome: z.string().min(2, 'Il nome deve avere almeno 2 caratteri').max(255),
  ruolo: z
    .string()
    .trim()
    .max(30, 'Il ruolo può contenere al massimo 30 caratteri')
    .default('collaboratore')
    .transform((v) => v || 'collaboratore'),
  img_url: optionalSafeHttpUrlSchema(500, 'URL immagine non valido (ammessi solo http/https)'),
  note: z.string().max(500).nullable().optional(),
  colore: z.string().max(30).nullable().optional(),
  is_visible: z.boolean().default(true),
  is_active: z.boolean().default(true),
  red_flags: z.number().int().min(0).default(0),
  admin: z.boolean().default(false),
  preferito: z.boolean().default(false),
});

export type ProfessionistaInput = z.infer<typeof professionistaSchema>;