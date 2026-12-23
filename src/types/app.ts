import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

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
    kunde?: RecordUrl; // applookup -> URL zu 'Kundenverwaltung' Record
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
    fahrzeug?: RecordUrl; // applookup -> URL zu 'Fahrzeugverwaltung' Record
    kunde?: RecordUrl; // applookup -> URL zu 'Kundenverwaltung' Record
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
    kunde?: RecordUrl; // applookup -> URL zu 'Kundenverwaltung' Record
    auftrag?: RecordUrl; // applookup -> URL zu 'Auftragsverwaltung' Record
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
    kraftstoff: [{ key: "benzin", get label() { return lookupLabel('fahrzeugverwaltung', 'kraftstoff', "benzin") ?? "Benzin"; } }, { key: "diesel", get label() { return lookupLabel('fahrzeugverwaltung', 'kraftstoff', "diesel") ?? "Diesel"; } }, { key: "elektro", get label() { return lookupLabel('fahrzeugverwaltung', 'kraftstoff', "elektro") ?? "Elektro"; } }, { key: "hybrid", get label() { return lookupLabel('fahrzeugverwaltung', 'kraftstoff', "hybrid") ?? "Hybrid"; } }, { key: "cng", get label() { return lookupLabel('fahrzeugverwaltung', 'kraftstoff', "cng") ?? "Erdgas (CNG)"; } }, { key: "sonstige", get label() { return lookupLabel('fahrzeugverwaltung', 'kraftstoff', "sonstige") ?? "Sonstige"; } }],
  },
  'auftragsverwaltung': {
    auftragstyp: [{ key: "jahresinspektion", get label() { return lookupLabel('auftragsverwaltung', 'auftragstyp', "jahresinspektion") ?? "Jahresinspektion"; } }, { key: "reparatur", get label() { return lookupLabel('auftragsverwaltung', 'auftragstyp', "reparatur") ?? "Reparatur"; } }, { key: "reifenwechsel", get label() { return lookupLabel('auftragsverwaltung', 'auftragstyp', "reifenwechsel") ?? "Reifenwechsel"; } }, { key: "hu_au", get label() { return lookupLabel('auftragsverwaltung', 'auftragstyp', "hu_au") ?? "HU/AU-Vorbereitung"; } }, { key: "oelwechsel", get label() { return lookupLabel('auftragsverwaltung', 'auftragstyp', "oelwechsel") ?? "Ölwechsel"; } }, { key: "sonstiges", get label() { return lookupLabel('auftragsverwaltung', 'auftragstyp', "sonstiges") ?? "Sonstiges"; } }],
    status: [{ key: "offen", get label() { return lookupLabel('auftragsverwaltung', 'status', "offen") ?? "Offen"; } }, { key: "in_bearbeitung", get label() { return lookupLabel('auftragsverwaltung', 'status', "in_bearbeitung") ?? "In Bearbeitung"; } }, { key: "abgeschlossen", get label() { return lookupLabel('auftragsverwaltung', 'status', "abgeschlossen") ?? "Abgeschlossen"; } }, { key: "storniert", get label() { return lookupLabel('auftragsverwaltung', 'status', "storniert") ?? "Storniert"; } }],
    prioritaet: [{ key: "niedrig", get label() { return lookupLabel('auftragsverwaltung', 'prioritaet', "niedrig") ?? "Niedrig"; } }, { key: "normal", get label() { return lookupLabel('auftragsverwaltung', 'prioritaet', "normal") ?? "Normal"; } }, { key: "hoch", get label() { return lookupLabel('auftragsverwaltung', 'prioritaet', "hoch") ?? "Hoch"; } }],
  },
  'rechnungsverwaltung': {
    mwst_satz: [{ key: "mwst_19", get label() { return lookupLabel('rechnungsverwaltung', 'mwst_satz', "mwst_19") ?? "19 %"; } }, { key: "mwst_7", get label() { return lookupLabel('rechnungsverwaltung', 'mwst_satz', "mwst_7") ?? "7 %"; } }, { key: "mwst_0", get label() { return lookupLabel('rechnungsverwaltung', 'mwst_satz', "mwst_0") ?? "0 %"; } }],
    zahlungsstatus: [{ key: "offen", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsstatus', "offen") ?? "Offen"; } }, { key: "bezahlt", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsstatus', "bezahlt") ?? "Bezahlt"; } }, { key: "ueberfaellig", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsstatus', "ueberfaellig") ?? "Überfällig"; } }, { key: "teilbezahlt", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsstatus', "teilbezahlt") ?? "Teilbezahlt"; } }, { key: "storniert", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsstatus', "storniert") ?? "Storniert"; } }],
    zahlungsart: [{ key: "bar", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsart', "bar") ?? "Barzahlung"; } }, { key: "ec_karte", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsart', "ec_karte") ?? "EC-Karte"; } }, { key: "ueberweisung", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsart', "ueberweisung") ?? "Überweisung"; } }, { key: "kreditkarte", get label() { return lookupLabel('rechnungsverwaltung', 'zahlungsart', "kreditkarte") ?? "Kreditkarte"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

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