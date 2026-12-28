'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    question: 'Qual è la differenza tra Vetrina, Base/Plus/Ultra e Hub+?',
    answer:
      'Vetrina (€0) è una semplice pagina di presentazione con orari, contatti, link e QR Code. Base, Plus e Ultra includono catalogo, rubrica clienti e agenda interna privata (la vedi e la compili solo tu): cambia solo la capienza. Hub+ aggiunge l’agenda pubblica così i clienti prenotano online in autonomia.',
  },
  {
    question: 'Come funzionano il prezzo del 1° anno e il rinnovo?',
    answer:
      'I prezzi mensili evidenziati (€8,25, €12,40, €16,60 e €24,90/mese) si riferiscono al 1° anno con contratto annuale (€99, €149, €199 e €299/anno). Dal 2° anno il rinnovo passa rispettivamente a €10, €15, €20 o €30/mese.',
  },
  {
    question: 'Posso cambiare piano se la mia attività cresce?',
    answer:
      'Sì, puoi passare in qualsiasi momento a un piano con capienza maggiore o ad Hub+ senza perdere i dati, i contatti o lo storico già inseriti nel tuo Hub.',
  },
  {
    question: 'Come funzionano le postazioni su Hub+?',
    answer:
      'Nel piano Hub+ sono incluse 2 postazioni prenotabili, ognuna con i propri orari e disponibilità. Se siete 3 o più persone prenotabili, ogni postazione extra costa €8,25/mese con contratto annuale (€99 il 1° anno, poi €10/mese).',
  },
  {
    question: 'Devo caricare tutto io o potete farlo voi?',
    answer:
      'Puoi configurare tutto in autonomia dalla dashboard, oppure richiedere il servizio di avvio chiavi in mano (da €149 una tantum): ci mandi foto, orari e listini e ti consegniamo la pagina pronta all’uso.',
  },
  {
    question: 'Posso avere un dominio personale (es. tuonome.it)?',
    answer:
      'Sì, con il servizio dedicato (da €490 una tantum) colleghiamo un indirizzo tutto tuo con grafica dedicata, salvataggio come app sul telefono, notifiche e email automatiche ai clienti.',
  },
] as const;

export default function PricingFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={item.question}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-colors"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <span className="text-sm sm:text-base font-bold text-slate-950 dark:text-white">
                {item.question}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 sm:px-6 pb-5 pt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/70">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
