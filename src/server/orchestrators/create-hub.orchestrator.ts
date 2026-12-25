import { HubService } from "../services/hub.service";
import { ProfessionistiRepository } from "../repositories/professionisti.repository";
import { HubBillingRepository } from "../repositories/hub-billing.repository";
import { ConsensiRepository } from "../repositories/consensi.repository";
import { UserRepository } from "../repositories/user.repository";
import { StorageService } from "../services/storage.service";
import { HubInfoRepository } from "../repositories/hub-info.repository";
import { getHubStoragePath } from "@/types/storage-paths";
import { CreateHubWizardDTO, HubRow, TablesInsert } from "@/types";
import { createHubWizardSchema } from "@/lib/validations/hub-info";
import { isSafeHttpUrl } from "@/lib/validations/url";
import { sanitizeStoredIp } from "../auth/request-ip";
import { createClient } from "@/utils/supabase/server";

const ALLOWED_LOGO_MIMES: Record<string, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
};
const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB

export class CreateHubOrchestrator {
  static async execute(
    dto: CreateHubWizardDTO & { userId: string; userIp: string },
  ): Promise<HubRow> {
    const validatedDto = createHubWizardSchema.parse(dto);

    // 1. Recupero utente per impostare nome/cognome nel professionista
    const user = await UserRepository.findById(dto.userId);
    if (!user) {
      throw new Error("Utente creatore non trovato.");
    }

    // 2. Creazione dell'Hub
    const hub = await HubService.createHub({
      id_user: dto.userId,
      nome: validatedDto.nome,
      slug: validatedDto.slug,
      email: validatedDto.email,
      telefono: validatedDto.telefono || null,
      style: validatedDto.style || validatedDto.type || "default",
      categoria: validatedDto.categoria || "default",
      palette: validatedDto.palette || "emerald",
      has_products: validatedDto.has_products ?? false,
      has_dishes: validatedDto.has_dishes ?? false,
      has_services: validatedDto.has_services ?? false,
      has_booking: validatedDto.has_booking ?? true,
      indirizzo: validatedDto.indirizzo || null,
      citta: validatedDto.citta || null,
      cap: validatedDto.cap || null,
      provincia: validatedDto.provincia || null,
      sito_web: validatedDto.sito_web || null,
      descrizione: validatedDto.descrizione || null,
      is_active: true,
      is_visible: validatedDto.is_visible ?? true,
    });

    // 2.1 Gestione Caricamento e Salvataggio Logo iniziale su Supabase Storage
    if (validatedDto.logo_url) {
      try {
        if (validatedDto.logo_url.startsWith("data:")) {
          const parts = validatedDto.logo_url.split(",");
          if (parts.length === 2) {
            const mimeMatch = parts[0].match(/^data:(image\/[a-z0-9.+-]+);base64$/i);
            const contentType = mimeMatch ? mimeMatch[1].toLowerCase() : "";
            const ext = ALLOWED_LOGO_MIMES[contentType];
            if (ext) {
              const buffer = Buffer.from(parts[1], "base64");
              if (buffer.byteLength > 0 && buffer.byteLength <= MAX_LOGO_BYTES) {
                const storagePath = getHubStoragePath.logo(hub.id, `logo.${ext}`);
                const uploadRes = await StorageService.uploadFile(storagePath, buffer, contentType);
                if (uploadRes.url) {
                  await HubInfoRepository.updateHub(hub.id, { logo_url: uploadRes.url });
                  hub.logo_url = uploadRes.url;
                }
              }
            }
          }
        } else if (isSafeHttpUrl(validatedDto.logo_url)) {
          await HubInfoRepository.updateHub(hub.id, { logo_url: validatedDto.logo_url.trim() });
          hub.logo_url = validatedDto.logo_url.trim();
        }
      } catch (err: any) {
        console.warn("Avviso durante l'upload del logo dell'Hub su storage:", err?.message);
      }
    }

    // 3. Gestione del Professionista associato (Proprietario & Admin)
    // Nota: Il database potrebbe avere un trigger AFTER INSERT su hubs che crea già il professionista titolare.
    // Verifichiamo se esiste già per evitare la violazione del vincolo 'professionisti_user_hub_key'.
    try {
      const existingProfList = await ProfessionistiRepository.getByHubId(hub.id);
      const existingProf = existingProfList?.find((p) => p.id_user === dto.userId);

      if (existingProf) {
        await ProfessionistiRepository.update(existingProf.id, {
          nome: `${user.nome} ${user.cognome}`.trim(),
          ruolo: "Titolare",
          admin: true,
          is_active: true,
          is_visible: true,
        });
      } else {
        await ProfessionistiRepository.create({
          id_hub: hub.id,
          id_user: dto.userId,
          nome: `${user.nome} ${user.cognome}`.trim(),
          ruolo: "Titolare",
          admin: true,
          is_active: true,
          is_visible: true,
          red_flags: 0,
          preferito: false,
        });
      }
    } catch (err: any) {
      console.warn("Nota inserimento professionista titolare (già creato da trigger DB):", err?.message);
    }

    const safeIp = sanitizeStoredIp(dto.userIp);

    // 4. Inserimento Billing Info & Consensi con rollback di sicurezza in caso di errore
    try {
      const hasBilling =
        dto.ragione_sociale ||
        dto.partita_iva ||
        dto.codice_fiscale ||
        dto.sdi_code ||
        dto.pec ||
        dto.indirizzo_fatturazione;

      if (hasBilling) {
        await HubBillingRepository.create({
          hub_id: hub.id,
          ragione_sociale: dto.ragione_sociale || null,
          partita_iva: dto.partita_iva || null,
          codice_fiscale: dto.codice_fiscale || null,
          sdi_code: dto.sdi_code || null,
          pec: dto.pec || null,
          indirizzo_fatturazione: dto.indirizzo_fatturazione || null,
        });
      }

      const consensiToInsert: TablesInsert<"consensi_autorizzazioni">[] = [];

      if (dto.accettaTermini) {
        consensiToInsert.push({
          id_user: dto.userId,
          id_hub: hub.id,
          tipo_consenso: "TERMINI_E_CONDIZIONI",
          versione_policy: "v1.0",
          stato: "ACCETTATO",
          ip_address: safeIp,
        });
      }

      if (dto.accettaPrivacy) {
        consensiToInsert.push({
          id_user: dto.userId,
          id_hub: hub.id,
          tipo_consenso: "PRIVACY_POLICY",
          versione_policy: "v1.0",
          stato: "ACCETTATO",
          ip_address: safeIp,
        });
      }

      if (consensiToInsert.length > 0) {
        await ConsensiRepository.createMany(consensiToInsert);
      }
    } catch (postInsertError) {
      // Evita Hub "fantasma" se fatturazione o consensi falliscono dopo la creazione dell'Hub
      try {
        const supabase = await createClient();
        await supabase.from("hubs").delete().eq("id", hub.id).eq("id_user", dto.userId);
      } catch (rollbackErr) {
        console.warn("Rollback Hub fallito dopo errore post-creazione:", rollbackErr);
      }
      throw postInsertError;
    }

    return hub;
  }
}
