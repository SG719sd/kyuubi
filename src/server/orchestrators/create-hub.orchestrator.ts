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
    const selectedPlan = validatedDto.piano ?? "card";
    const isCardPlan = selectedPlan === "card";

    const hub = await HubService.createHub({
      id_user: dto.userId,
      nome: validatedDto.nome,
      slug: validatedDto.slug,
      email: validatedDto.email,
      telefono: validatedDto.telefono || null,
      style: validatedDto.style || validatedDto.type || "default",
      categoria: validatedDto.categoria?.trim() || "nc",
      sottocategoria: validatedDto.sottocategoria?.trim() || "default",
      palette: validatedDto.palette || "emerald",
      piano: selectedPlan,
      has_products: isCardPlan ? false : (validatedDto.has_products ?? false),
      has_dishes: isCardPlan ? false : (validatedDto.has_dishes ?? false),
      has_services: isCardPlan ? false : (validatedDto.has_services ?? false),
      has_booking: isCardPlan ? false : (validatedDto.has_booking ?? true),
      indirizzo: validatedDto.indirizzo || null,
      citta: validatedDto.citta || null,
      cap: validatedDto.cap || null,
      provincia: validatedDto.provincia || null,
      sito_web: validatedDto.sito_web || null,
      descrizione: validatedDto.descrizione || null,
      note: validatedDto.note?.trim() || null,
      is_active: true,
      is_visible: validatedDto.is_visible ?? true,
    });

    // 2.1 Gestione Caricamento e Salvataggio Logo e Banner iniziali su Supabase Storage
    const uploadInitialImage = async (
      rawValue: string | null | undefined,
      field: "logo_url" | "banner_url",
      buildPath: (filename: string) => string,
      baseName: string,
    ) => {
      if (!rawValue) return;
      try {
        if (rawValue.startsWith("data:")) {
          const parts = rawValue.split(",");
          if (parts.length === 2) {
            const mimeMatch = parts[0].match(/^data:(image\/[a-z0-9.+-]+);base64$/i);
            const contentType = mimeMatch ? mimeMatch[1].toLowerCase() : "";
            const ext = ALLOWED_LOGO_MIMES[contentType];
            if (ext) {
              const buffer = Buffer.from(parts[1], "base64");
              if (buffer.byteLength > 0 && buffer.byteLength <= MAX_LOGO_BYTES) {
                const storagePath = buildPath(`${baseName}.${ext}`);
                const uploadRes = await StorageService.uploadFile(storagePath, buffer, contentType);
                if (uploadRes.url) {
                  await HubInfoRepository.updateHub(hub.id, { [field]: uploadRes.url });
                  hub[field] = uploadRes.url;
                }
              }
            }
          }
        } else if (isSafeHttpUrl(rawValue)) {
          const trimmed = rawValue.trim();
          await HubInfoRepository.updateHub(hub.id, { [field]: trimmed });
          hub[field] = trimmed;
        }
      } catch (err: any) {
        console.warn(`Avviso durante l'upload di ${field} dell'Hub su storage:`, err?.message);
      }
    };

    await Promise.all([
      uploadInitialImage(
        validatedDto.logo_url,
        "logo_url",
        (filename) => getHubStoragePath.logo(hub.id, filename),
        "logo",
      ),
      uploadInitialImage(
        validatedDto.banner_url,
        "banner_url",
        (filename) => getHubStoragePath.banner(hub.id, filename),
        "banner",
      ),
    ]);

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
