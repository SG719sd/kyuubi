export type AgendaModule = 'prenotazioni' | 'carrelli' | 'comandi';
export type CatalogItemKind = 'servizio' | 'prodotto' | 'piatto';
export type AgendaStatus = 'pending' | 'confermata' | 'completata' | 'cancellata';
export type AgendaViewMode = 'agenda' | 'elenco';
export type AgendaListLayout = 'grouped' | 'list' | 'table';

export const AGENDA_STATUS_VALUES: AgendaStatus[] = [
  'pending',
  'confermata',
  'completata',
  'cancellata',
];

export const AGENDA_MODULE_VALUES: AgendaModule[] = [
  'prenotazioni',
  'carrelli',
  'comandi',
];

export function isValidAgendaModule(value: unknown): value is AgendaModule {
  return (
    value === 'prenotazioni' || value === 'carrelli' || value === 'comandi'
  );
}

export interface AgendaModuleConfig {
  module: AgendaModule;
  headerTable: 'prenotazioni' | 'carrelli' | 'comandi';
  itemsTable: 'prenotazioni_items' | 'carrelli_items' | 'comandi_items';
  foreignKey: 'id_prenotazione' | 'id_carrello' | 'id_comando';
  allowedItemTypes: CatalogItemKind[];
  defaultItemKind: CatalogItemKind;
  defaultView: AgendaViewMode;
  defaultLayout: AgendaListLayout;
  defaultTime: string;
  defaultDurationMinutes: number;
  ordiniDefault: boolean;
  accent: 'indigo' | 'amber' | 'rose';
  pagePath: 'prenotazioni' | 'carrelli' | 'comande';
  labels: {
    singular: string;
    plural: string;
    countLabel: string;
    agendaTab: string;
    listTab: string;
    newButton: string;
    fabLabel: string;
    emptyTitle: string;
    emptyHint: string;
    searchPlaceholder: string;
    operatorAll: string;
    operatorUnassigned: string;
    timeHeader: string;
    clientHeader: string;
    itemsHeader: string;
    operatorHeader: string;
    status: Record<AgendaStatus, string>;
    quickAdvance: Partial<Record<AgendaStatus, { next: AgendaStatus; label: string }>>;
    overdueHint: string;
  };
}

export const AGENDA_MODULES: Record<AgendaModule, AgendaModuleConfig> = {
  prenotazioni: {
    module: 'prenotazioni',
    headerTable: 'prenotazioni',
    itemsTable: 'prenotazioni_items',
    foreignKey: 'id_prenotazione',
    allowedItemTypes: ['servizio'],
    defaultItemKind: 'servizio',
    defaultView: 'agenda',
    defaultLayout: 'grouped',
    defaultTime: '09:00',
    defaultDurationMinutes: 30,
    ordiniDefault: false,
    accent: 'indigo',
    pagePath: 'prenotazioni',
    labels: {
      singular: 'Prenotazione',
      plural: 'Prenotazioni',
      countLabel: 'appuntamenti',
      agendaTab: 'Agenda',
      listTab: 'Elenco',
      newButton: 'Nuova',
      fabLabel: 'Nuova prenotazione',
      emptyTitle: 'Nessun appuntamento nel periodo selezionato',
      emptyHint: 'Prova ad ampliare le date, rimuovere i filtri o creare una nuova prenotazione.',
      searchPlaceholder: 'Cerca cliente, telefono, servizio o nota...',
      operatorAll: 'Tutti gli operatori',
      operatorUnassigned: 'Non assegnato',
      timeHeader: 'Ora',
      clientHeader: 'Cliente',
      itemsHeader: 'Servizi',
      operatorHeader: 'Operatore',
      status: {
        pending: 'In attesa',
        confermata: 'Confermata',
        completata: 'Completata',
        cancellata: 'Cancellata',
      },
      quickAdvance: {
        pending: { next: 'confermata', label: 'Conferma' },
        confermata: { next: 'completata', label: 'Completa' },
      },
      overdueHint: 'In ritardo',
    },
  },
  carrelli: {
    module: 'carrelli',
    headerTable: 'carrelli',
    itemsTable: 'carrelli_items',
    foreignKey: 'id_carrello',
    allowedItemTypes: ['prodotto', 'piatto', 'servizio'],
    defaultItemKind: 'prodotto',
    defaultView: 'elenco',
    defaultLayout: 'grouped',
    defaultTime: '10:00',
    defaultDurationMinutes: 15,
    ordiniDefault: true,
    accent: 'amber',
    pagePath: 'carrelli',
    labels: {
      singular: 'Carrello',
      plural: 'Carrelli',
      countLabel: 'ordini',
      agendaTab: 'Agenda',
      listTab: 'Elenco',
      newButton: 'Nuovo Ordine',
      fabLabel: 'Nuovo carrello',
      emptyTitle: 'Nessun carrello nel periodo selezionato',
      emptyHint: 'Amplia le date, modifica i filtri o registra un nuovo ordine prodotti.',
      searchPlaceholder: 'Cerca cliente, prodotto, nota o #ordine...',
      operatorAll: 'Tutto lo staff',
      operatorUnassigned: 'Banco / Ritiro',
      timeHeader: 'Ritiro',
      clientHeader: 'Cliente',
      itemsHeader: 'Articoli',
      operatorHeader: 'Addetto',
      status: {
        pending: 'In attesa',
        confermata: 'In allestimento',
        completata: 'Ritirato / Pagato',
        cancellata: 'Annullato',
      },
      quickAdvance: {
        pending: { next: 'confermata', label: 'Allestisci' },
        confermata: { next: 'completata', label: 'Consegna' },
      },
      overdueHint: 'In ritardo',
    },
  },
  comandi: {
    module: 'comandi',
    headerTable: 'comandi',
    itemsTable: 'comandi_items',
    foreignKey: 'id_comando',
    allowedItemTypes: ['piatto', 'prodotto', 'servizio'],
    defaultItemKind: 'piatto',
    defaultView: 'elenco',
    defaultLayout: 'grouped',
    defaultTime: '12:30',
    defaultDurationMinutes: 20,
    ordiniDefault: true,
    accent: 'rose',
    pagePath: 'comande',
    labels: {
      singular: 'Comanda',
      plural: 'Comande',
      countLabel: 'comande',
      agendaTab: 'Agenda',
      listTab: 'Elenco',
      newButton: 'Nuova Comanda',
      fabLabel: 'Nuova comanda',
      emptyTitle: 'Nessuna comanda nel periodo selezionato',
      emptyHint: 'Amplia le date, modifica i filtri o apri una nuova comanda di cucina/sala.',
      searchPlaceholder: 'Cerca cliente, tavolo, piatto o nota...',
      operatorAll: 'Tutto lo staff',
      operatorUnassigned: 'Sala / Cucina',
      timeHeader: 'Orario',
      clientHeader: 'Cliente / Tavolo',
      itemsHeader: 'Voci',
      operatorHeader: 'Operatore',
      status: {
        pending: 'In attesa',
        confermata: 'In preparazione',
        completata: 'Servita / Ritirata',
        cancellata: 'Annullata',
      },
      quickAdvance: {
        pending: { next: 'confermata', label: 'In cucina' },
        confermata: { next: 'completata', label: 'Servita' },
      },
      overdueHint: 'In ritardo',
    },
  },
};

export function getAgendaModuleConfig(module: AgendaModule): AgendaModuleConfig {
  return AGENDA_MODULES[module];
}
