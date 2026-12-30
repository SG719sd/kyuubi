"use client";

import { useState, useEffect, useTransition, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, UserCheck, User } from "lucide-react";
import { compressAndConvertToWebP } from "@/lib/image-optimizer";
import { getHubStoragePath } from "@/types/storage-paths";
import {
  createProfessionistaAction,
  updateProfessionistaAction,
  updateImmagineProfessionistaAction,
} from "@/server/actions/professionisti.actions";
import { uploadMediaAction } from "@/server/actions/storage.actions";

const PRESET_COLORS = [
  "#3B82F6", // Blu
  "#10B981", // Verde
  "#F59E0B", // Giallo
  "#EF4444", // Rosso
  "#8B5CF6", // Viola
  "#EC4899", // Rosa
];

export default function ProfessionistaDrawer({
  isOpen,
  onClose,
  hubId,
  hubSlug,
  initialData,
}: {
  isOpen: boolean;
  onClose: () => void;
  hubId: string;
  hubSlug: string;
  initialData?: any;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const actionLockRef = useRef(false);
  const isBusy = isSubmitting || isPending;
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  const [form, setForm] = useState({
    id_user: "",
    nome: "",
    ruolo: "collaboratore",
    img_url: "",
    note: "",
    colore: "",
    admin: false,
    is_visible: true,
    is_active: true,
    preferito: false,
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        id_user: initialData.id_user || "",
        nome: initialData.nome || "",
        ruolo: initialData.ruolo || "collaboratore",
        img_url: initialData.img_url || "",
        note: initialData.note || "",
        colore: initialData.colore || "",
        admin: Boolean(initialData.admin),
        is_visible: Boolean(initialData.is_visible),
        is_active: Boolean(initialData.is_active),
        preferito: Boolean(initialData.preferito),
      });
      setImagePreview(initialData.img_url || "");
    } else {
      setForm({
        id_user: "",
        nome: "",
        ruolo: "collaboratore",
        img_url: "",
        note: "",
        colore: "",
        admin: false,
        is_visible: true,
        is_active: true,
        preferito: false,
      });
      setImagePreview("");
    }
    setImageFile(null);
    setErrorMsg(null);
    actionLockRef.current = false;
    setIsSubmitting(false);
  }, [initialData, isOpen]);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const payload = {
        ...form,
        id_hub: hubId,
        id_user: form.id_user.trim() ? form.id_user.trim() : null,
        ruolo: form.ruolo.trim() || "collaboratore",
        img_url: form.img_url.trim() || null,
        note: form.note.trim() || null,
        colore: form.colore.trim() || null,
        red_flags: initialData?.red_flags ?? 0,
      };

      let profId = initialData?.id;

      // 1. Salvataggio / Aggiornamento dati base del professionista
      if (initialData) {
        const res = await updateProfessionistaAction(
          initialData.id,
          payload,
          hubSlug,
        );
        if (!res.success) {
          setErrorMsg(res.error);
          actionLockRef.current = false;
          setIsSubmitting(false);
          return;
        }
      } else {
        const res = await createProfessionistaAction(payload, hubSlug);
        if (!res.success) {
          setErrorMsg(res.error || "Errore creazione");
          actionLockRef.current = false;
          setIsSubmitting(false);
          return;
        }

        if ("data" in res && res.data) {
          profId = (res as { data: { id: number } }).data.id;
        } else {
          setErrorMsg("Errore creazione: dati non trovati");
          actionLockRef.current = false;
          setIsSubmitting(false);
          return;
        }
      }

      // 2. Elaborazione e Upload Foto Professionista via Server Action
      if (imageFile && profId) {
        try {
          const webpBlob = await compressAndConvertToWebP(
            imageFile,
            400,
            400,
            0.82,
          );
          const fileName = `prof_${profId}.webp`;
          const storagePath = getHubStoragePath.professionista(hubId, fileName);

          const formData = new FormData();
          formData.append("file", webpBlob, fileName);
          formData.append("storagePath", storagePath);

          const uploadRes = await uploadMediaAction(formData);
          if (!uploadRes.success || !uploadRes.url) {
            throw new Error(uploadRes.error || "Errore upload immagine");
          }

          const displayUrl = uploadRes.url;

          // Salva l'URL con il query string di cache busting
          await updateImmagineProfessionistaAction(profId, displayUrl, hubSlug);
        } catch (imgErr: any) {
          setErrorMsg(
            `Professionista salvato, ma errore upload immagine: ${imgErr.message}`,
          );
          actionLockRef.current = false;
          setIsSubmitting(false);
          return;
        }
      }

      // 3. Refresh e chiusura (mantiene il blocco fino alla chiusura)
      startTransition(() => {
        router.refresh();
        onClose();
      });
    } catch (err: any) {
      setErrorMsg(err?.message || "Errore imprevisto durante il salvataggio");
      actionLockRef.current = false;
      setIsSubmitting(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={() => {
          if (!isBusy) onClose();
        }}
      />

      <div className="relative z-10 w-full max-w-full sm:max-w-md h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col justify-between border-l border-slate-200 dark:border-slate-800 overflow-x-hidden">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center gap-3 bg-slate-50/50 dark:bg-slate-950/50 shrink-0">
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900 dark:text-white text-base tracking-tight flex items-center gap-2 truncate">
                <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span className="truncate">
                  {initialData
                    ? "Modifica Professionista"
                    : "Nuovo Professionista"}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                Compila i dettagli e le autorizzazioni del profilo.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center transition-all shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form Body */}
          <form
            id="prof-form"
            onSubmit={handleSubmit}
            className="p-4 sm:p-6 space-y-4 overflow-y-auto overflow-x-hidden flex-1 min-w-0"
          >
            {errorMsg && (
              <div className="p-3.5 text-xs bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 rounded-2xl font-medium">
                {errorMsg}
              </div>
            )}

            {/* Avatar Preview & Upload */}
            <div className="p-3.5 sm:p-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Avatar Professionista
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center shrink-0">
                  {imagePreview ? (
                    <Image
                      src={imagePreview}
                      alt="Preview"
                      fill
                      sizes="64px"
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <User className="w-7 h-7 text-slate-400 dark:text-slate-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0 w-full">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full max-w-full text-xs text-slate-500 dark:text-slate-400 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950/60 dark:file:text-indigo-400 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-900/60 cursor-pointer transition-all"
                  />
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                    Verrà convertita in formato WebP automaticamente.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  User UUID (Consigliato)
                </label>
                <span className="text-[10px] text-slate-400 font-medium">Opzionale / Libero</span>
              </div>
              <input
                type="text"
                value={form.id_user}
                onChange={(e) => setForm({ ...form, id_user: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-mono"
                placeholder="es. c56a4180-65aa-4929-9e8c-529e84610bc4 (opzionale)"
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
                Collega l'account Kyuubi del professionista per consentirgli l'accesso all'agenda e ai propri servizi. Non è obbligatorio: puoi registrarlo liberamente anche senza UUID.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Nome e Cognome *
              </label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                placeholder="Mario Rossi"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="prof-ruolo"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Ruolo
                </label>
                <span className="text-[10px] text-slate-400 tabular-nums">
                  {form.ruolo.length}/30
                </span>
              </div>
              <input
                id="prof-ruolo"
                type="text"
                list="prof-ruolo-suggestions"
                maxLength={30}
                value={form.ruolo}
                onChange={(e) => setForm({ ...form, ruolo: e.target.value })}
                placeholder="es. Barbiere, Estetista, Receptionist, Titolare..."
                className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
              <datalist id="prof-ruolo-suggestions">
                <option value="Collaboratore" />
                <option value="Titolare" />
                <option value="Admin" />
              </datalist>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Puoi inserire qualsiasi ruolo personalizzato. Per i permessi amministrativi usa la spunta &ldquo;Ruolo Amministratore&rdquo; qui sotto.
              </p>
            </div>

            {/* Selection Colore identificativo */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Colore Identificativo
              </label>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 min-w-0">
                <input
                  type="color"
                  value={form.colore || "#3B82F6"}
                  onChange={(e) => setForm({ ...form, colore: e.target.value })}
                  className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer bg-white dark:bg-slate-950 p-1 shrink-0"
                />
                <input
                  type="text"
                  value={form.colore}
                  onChange={(e) => setForm({ ...form, colore: e.target.value })}
                  placeholder="#3B82F6"
                  className="w-24 shrink-0 border border-slate-200 dark:border-slate-800 p-2 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-mono"
                />
                <div className="flex items-center gap-1.5 overflow-x-auto py-1 min-w-0 flex-1">
                  {PRESET_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setForm({ ...form, colore: hex })}
                      className={`w-6 h-6 rounded-full border transition-colors shrink-0 cursor-pointer ${
                        form.colore === hex
                          ? "ring-2 ring-offset-1 ring-slate-900 dark:ring-white border-white dark:border-slate-900 shadow-xs"
                          : "border-transparent hover:border-slate-400"
                      }`}
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Note Interne
              </label>
              <textarea
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                rows={3}
                placeholder="Eventuali note interne..."
              />
            </div>

            {/* Toggle Flags */}
            <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-5">
              <label className="flex justify-between items-center cursor-pointer select-none py-1 gap-3">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Ruolo Amministratore
                </span>
                <input
                  type="checkbox"
                  checked={form.admin}
                  onChange={(e) =>
                    setForm({ ...form, admin: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 dark:border-slate-700 dark:bg-slate-900 focus:ring-indigo-500 shrink-0"
                />
              </label>
              <label className="flex justify-between items-center cursor-pointer select-none py-1 gap-3">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Visibile nel profilo e nelle agende
                </span>
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(e) =>
                    setForm({ ...form, is_visible: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 dark:border-slate-700 dark:bg-slate-900 focus:ring-indigo-500 shrink-0"
                />
              </label>
              <label className="flex justify-between items-center cursor-pointer select-none py-1 gap-3">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Utente Attivo
                </span>
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({ ...form, is_active: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 dark:border-slate-700 dark:bg-slate-900 focus:ring-indigo-500 shrink-0"
                />
              </label>
              <label className="flex justify-between items-center cursor-pointer select-none py-1 gap-3">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Segna come Preferito
                </span>
                <input
                  type="checkbox"
                  checked={form.preferito}
                  onChange={(e) =>
                    setForm({ ...form, preferito: e.target.checked })
                  }
                  className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 dark:border-slate-700 dark:bg-slate-900 focus:ring-indigo-500 shrink-0"
                />
              </label>
            </div>
          </form>

          {/* Footer Actions */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="flex-1 sm:flex-none px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-center cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="submit"
              form="prof-form"
              disabled={isBusy}
              className="flex-1 sm:flex-none px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none text-center cursor-pointer"
            >
              {isBusy ? "Salvataggio..." : "Salva Modifiche"}
            </button>
          </div>
      </div>
    </div>
  );
}
