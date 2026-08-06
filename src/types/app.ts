// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Kundenverwaltung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    telefon?: string;
    email?: string;
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    notizen?: string;
  };
}

export interface Fahrzeugverwaltung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    kennzeichen?: string;
    marke?: string;
    modell?: string;
    baujahr?: number;
    fin?: string;
    kilometerstand?: number;
    kraftstoff?: LookupValue;
    kunde?: string; // applookup -> URL zu 'Kundenverwaltung' Record
    fahrzeug_notizen?: string;
  };
}

export interface Auftragsverwaltung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    auftragsnummer?: string;
    auftragstyp?: LookupValue;
    arbeitsbeschreibung?: string;
    wunschtermin?: string; // Format: YYYY-MM-DD oder ISO String
    status?: LookupValue;
    prioritaet?: LookupValue;
    fahrzeug?: string; // applookup -> URL zu 'Fahrzeugverwaltung' Record
    kunde?: string; // applookup -> URL zu 'Kundenverwaltung' Record
    geschaetzter_preis?: number;
    auftrag_notizen?: string;
  };
}

export interface Rechnungsverwaltung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    rechnungsnummer?: string;
    rechnungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    nettobetrag?: number;
    mwst_satz?: LookupValue;
    mwst_betrag?: number;
    gesamtbetrag?: number;
    zahlungsstatus?: LookupValue;
    zahlungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    zahlungsart?: LookupValue;
    kunde?: string; // applookup -> URL zu 'Kundenverwaltung' Record
    auftrag?: string; // applookup -> URL zu 'Auftragsverwaltung' Record
    rechnung_pdf?: string;
    rechnung_notizen?: string;
    faelligkeitsdatum?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export const APP_IDS = {
  KUNDENVERWALTUNG: '6a74271e62989e799a49b8af',
  FAHRZEUGVERWALTUNG: '6a74275f937b9e7a9164b8e3',
  AUFTRAGSVERWALTUNG: '6a742761b516da671500b6db',
  RECHNUNGSVERWALTUNG: '6a7427629e38d65ce01b0889',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'fahrzeugverwaltung': {
    kraftstoff: [{ key: "benzin", label: "Benzin" }, { key: "diesel", label: "Diesel" }, { key: "elektro", label: "Elektro" }, { key: "hybrid", label: "Hybrid" }, { key: "cng", label: "Erdgas (CNG)" }, { key: "sonstige", label: "Sonstige" }],
  },
  'auftragsverwaltung': {
    auftragstyp: [{ key: "jahresinspektion", label: "Jahresinspektion" }, { key: "reparatur", label: "Reparatur" }, { key: "reifenwechsel", label: "Reifenwechsel" }, { key: "hu_au", label: "HU/AU-Vorbereitung" }, { key: "oelwechsel", label: "Ölwechsel" }, { key: "sonstiges", label: "Sonstiges" }],
    status: [{ key: "offen", label: "Offen" }, { key: "in_bearbeitung", label: "In Bearbeitung" }, { key: "abgeschlossen", label: "Abgeschlossen" }, { key: "storniert", label: "Storniert" }],
    prioritaet: [{ key: "niedrig", label: "Niedrig" }, { key: "normal", label: "Normal" }, { key: "hoch", label: "Hoch" }],
  },
  'rechnungsverwaltung': {
    mwst_satz: [{ key: "mwst_7", label: "7 %" }, { key: "mwst_19", label: "19 %" }, { key: "mwst_0", label: "0 %" }],
    zahlungsstatus: [{ key: "offen", label: "Offen" }, { key: "bezahlt", label: "Bezahlt" }, { key: "ueberfaellig", label: "Überfällig" }, { key: "teilbezahlt", label: "Teilbezahlt" }, { key: "storniert", label: "Storniert" }],
    zahlungsart: [{ key: "bar", label: "Barzahlung" }, { key: "ec_karte", label: "EC-Karte" }, { key: "ueberweisung", label: "Überweisung" }, { key: "kreditkarte", label: "Kreditkarte" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'kundenverwaltung': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'telefon': 'string/tel',
    'email': 'string/email',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'notizen': 'string/textarea',
  },
  'fahrzeugverwaltung': {
    'kennzeichen': 'string/text',
    'marke': 'string/text',
    'modell': 'string/text',
    'baujahr': 'number',
    'fin': 'string/text',
    'kilometerstand': 'number',
    'kraftstoff': 'lookup/select',
    'kunde': 'applookup/select',
    'fahrzeug_notizen': 'string/textarea',
  },
  'auftragsverwaltung': {
    'auftragsnummer': 'string/text',
    'auftragstyp': 'lookup/select',
    'arbeitsbeschreibung': 'string/textarea',
    'wunschtermin': 'date/datetimeminute',
    'status': 'lookup/select',
    'prioritaet': 'lookup/radio',
    'fahrzeug': 'applookup/select',
    'kunde': 'applookup/select',
    'geschaetzter_preis': 'number',
    'auftrag_notizen': 'string/textarea',
  },
  'rechnungsverwaltung': {
    'rechnungsnummer': 'string/text',
    'rechnungsdatum': 'date/date',
    'nettobetrag': 'number',
    'mwst_satz': 'lookup/radio',
    'mwst_betrag': 'number',
    'gesamtbetrag': 'number',
    'zahlungsstatus': 'lookup/select',
    'zahlungsdatum': 'date/date',
    'zahlungsart': 'lookup/select',
    'kunde': 'applookup/select',
    'auftrag': 'applookup/select',
    'rechnung_pdf': 'file',
    'rechnung_notizen': 'string/textarea',
    'faelligkeitsdatum': 'date/date',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
  'kundenverwaltung': [
    { field: 'kunde', entity: 'fahrzeugverwaltung' },
    { field: 'kunde', entity: 'auftragsverwaltung' },
    { field: 'kunde', entity: 'rechnungsverwaltung' },
  ],
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateKundenverwaltung = StripLookup<Kundenverwaltung['fields']>;
export type CreateFahrzeugverwaltung = StripLookup<Fahrzeugverwaltung['fields']>;
export type CreateAuftragsverwaltung = StripLookup<Auftragsverwaltung['fields']>;
export type CreateRechnungsverwaltung = StripLookup<Rechnungsverwaltung['fields']>;