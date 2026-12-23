/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { formatDate, formatDateTime } from '@/lib/formatters';
import { policyLabel } from './policy';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'kundenverwaltung' | 'fahrzeugverwaltung' | 'auftragsverwaltung' | 'rechnungsverwaltung';

/** The text fields of each entity — what a search may run over (generated;
 *  `never` for an entity without text of its own, e.g. a link table). */
export interface StringFields {
  "kundenverwaltung": "vorname" | "nachname" | "telefon" | "email" | "strasse" | "hausnummer" | "plz" | "ort" | "notizen";
  "fahrzeugverwaltung": "kennzeichen" | "marke" | "modell" | "fin" | "fahrzeug_notizen";
  "auftragsverwaltung": "auftragsnummer" | "arbeitsbeschreibung" | "auftrag_notizen";
  "rechnungsverwaltung": "rechnungsnummer" | "rechnung_notizen";
}
export type StringFieldKey<E extends EntityKey> = E extends keyof StringFields ? StringFields[E] : never;

/** The applookup fields of each entity (generated). A pick stored through
 *  `form.set` on one of these must carry its display name — at compile time
 *  (`StepForm.set`), because the review would otherwise show the id. */
export interface RecordFields {
  "kundenverwaltung": never;
  "fahrzeugverwaltung": "kunde";
  "auftragsverwaltung": "fahrzeug" | "kunde";
  "rechnungsverwaltung": "kunde" | "auftrag";
}
export type RecordFieldKey<E extends EntityKey> = E extends keyof RecordFields ? RecordFields[E] : never;

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it as a value. `file` is false: a file is UPLOADED
   *  (`form.file(key)` → FileField; the chosen file travels in the create as a data URL). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "kundenverwaltung": {
    "key": "kundenverwaltung",
    "appId": "6a74271e62989e799a49b8af",
    "label": "Kundenverwaltung",
    "pascal": "Kundenverwaltung",
    "single": "KundenverwaltungEntry"
  },
  "fahrzeugverwaltung": {
    "key": "fahrzeugverwaltung",
    "appId": "6a74275f937b9e7a9164b8e3",
    "label": "Fahrzeugverwaltung",
    "pascal": "Fahrzeugverwaltung",
    "single": "FahrzeugverwaltungEntry"
  },
  "auftragsverwaltung": {
    "key": "auftragsverwaltung",
    "appId": "6a742761b516da671500b6db",
    "label": "Auftragsverwaltung",
    "pascal": "Auftragsverwaltung",
    "single": "AuftragsverwaltungEntry"
  },
  "rechnungsverwaltung": {
    "key": "rechnungsverwaltung",
    "appId": "6a7427629e38d65ce01b0889",
    "label": "Rechnungsverwaltung",
    "pascal": "Rechnungsverwaltung",
    "single": "RechnungsverwaltungEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "kundenverwaltung": {
    "vorname": {
      "key": "vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "nachname": {
      "key": "nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "telefon": {
      "key": "telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": false,
      "label": "Telefonnummer",
      "writable": true,
      "autoComplete": "tel"
    },
    "email": {
      "key": "email",
      "fulltype": "string/email",
      "kind": "email",
      "required": false,
      "label": "E-Mail-Adresse",
      "writable": true,
      "autoComplete": "email"
    },
    "strasse": {
      "key": "strasse",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Straße",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-line1"
    },
    "hausnummer": {
      "key": "hausnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hausnummer",
      "writable": true,
      "maxLength": 4000
    },
    "plz": {
      "key": "plz",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    },
    "ort": {
      "key": "ort",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Ort",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-level2"
    },
    "notizen": {
      "key": "notizen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Notizen",
      "writable": true
    }
  },
  "fahrzeugverwaltung": {
    "kennzeichen": {
      "key": "kennzeichen",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Kennzeichen",
      "writable": true,
      "maxLength": 4000
    },
    "marke": {
      "key": "marke",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Marke",
      "writable": true,
      "maxLength": 4000
    },
    "modell": {
      "key": "modell",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Modell",
      "writable": true,
      "maxLength": 4000
    },
    "baujahr": {
      "key": "baujahr",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Baujahr",
      "writable": true
    },
    "fin": {
      "key": "fin",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Fahrzeugidentifikationsnummer (FIN)",
      "writable": true,
      "maxLength": 4000
    },
    "kilometerstand": {
      "key": "kilometerstand",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Kilometerstand (km)",
      "writable": true
    },
    "kraftstoff": {
      "key": "kraftstoff",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Kraftstoffart",
      "writable": true,
      "options": [
        "benzin",
        "diesel",
        "elektro",
        "hybrid",
        "cng",
        "sonstige"
      ]
    },
    "kunde": {
      "key": "kunde",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Kunde",
      "writable": true,
      "targetAppId": "6a74271e62989e799a49b8af",
      "targetEntity": "kundenverwaltung"
    },
    "fahrzeug_notizen": {
      "key": "fahrzeug_notizen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Notizen zum Fahrzeug",
      "writable": true
    }
  },
  "auftragsverwaltung": {
    "auftragsnummer": {
      "key": "auftragsnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Auftragsnummer",
      "writable": true,
      "maxLength": 4000
    },
    "auftragstyp": {
      "key": "auftragstyp",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Auftragstyp",
      "writable": true,
      "options": [
        "jahresinspektion",
        "reparatur",
        "reifenwechsel",
        "hu_au",
        "oelwechsel",
        "sonstiges"
      ]
    },
    "arbeitsbeschreibung": {
      "key": "arbeitsbeschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": true,
      "label": "Arbeitsbeschreibung",
      "writable": true
    },
    "wunschtermin": {
      "key": "wunschtermin",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Wunschtermin",
      "writable": true
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Status",
      "writable": true,
      "options": [
        "offen",
        "in_bearbeitung",
        "abgeschlossen",
        "storniert"
      ]
    },
    "prioritaet": {
      "key": "prioritaet",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": false,
      "label": "Priorität",
      "writable": true,
      "options": [
        "niedrig",
        "normal",
        "hoch"
      ]
    },
    "fahrzeug": {
      "key": "fahrzeug",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Fahrzeug",
      "writable": true,
      "targetAppId": "6a74275f937b9e7a9164b8e3",
      "targetEntity": "fahrzeugverwaltung"
    },
    "kunde": {
      "key": "kunde",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Kunde",
      "writable": true,
      "targetAppId": "6a74271e62989e799a49b8af",
      "targetEntity": "kundenverwaltung"
    },
    "geschaetzter_preis": {
      "key": "geschaetzter_preis",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Geschätzter Preis (€)",
      "writable": true,
      "format": "currency"
    },
    "auftrag_notizen": {
      "key": "auftrag_notizen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Interne Notizen",
      "writable": true
    }
  },
  "rechnungsverwaltung": {
    "rechnungsnummer": {
      "key": "rechnungsnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Rechnungsnummer",
      "writable": true,
      "maxLength": 4000
    },
    "rechnungsdatum": {
      "key": "rechnungsdatum",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Rechnungsdatum",
      "writable": true
    },
    "nettobetrag": {
      "key": "nettobetrag",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Nettobetrag (€)",
      "writable": true,
      "format": "currency"
    },
    "mwst_satz": {
      "key": "mwst_satz",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Mehrwertsteuersatz",
      "writable": true,
      "options": [
        "mwst_19",
        "mwst_7",
        "mwst_0"
      ]
    },
    "mwst_betrag": {
      "key": "mwst_betrag",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Mehrwertsteuerbetrag (€)",
      "writable": true,
      "format": "currency"
    },
    "gesamtbetrag": {
      "key": "gesamtbetrag",
      "fulltype": "number",
      "kind": "number",
      "required": true,
      "label": "Gesamtbetrag (€)",
      "writable": true,
      "format": "currency"
    },
    "zahlungsstatus": {
      "key": "zahlungsstatus",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": true,
      "label": "Zahlungsstatus",
      "writable": true,
      "options": [
        "offen",
        "bezahlt",
        "ueberfaellig",
        "teilbezahlt",
        "storniert"
      ]
    },
    "zahlungsdatum": {
      "key": "zahlungsdatum",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Zahlungsdatum",
      "writable": true
    },
    "zahlungsart": {
      "key": "zahlungsart",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Zahlungsart",
      "writable": true,
      "options": [
        "bar",
        "ec_karte",
        "ueberweisung",
        "kreditkarte"
      ]
    },
    "kunde": {
      "key": "kunde",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Kunde",
      "writable": true,
      "targetAppId": "6a74271e62989e799a49b8af",
      "targetEntity": "kundenverwaltung"
    },
    "auftrag": {
      "key": "auftrag",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Zugehöriger Auftrag",
      "writable": true,
      "targetAppId": "6a742761b516da671500b6db",
      "targetEntity": "auftragsverwaltung"
    },
    "rechnung_pdf": {
      "key": "rechnung_pdf",
      "fulltype": "file",
      "kind": "file",
      "required": false,
      "label": "Rechnungs-PDF",
      "writable": false
    },
    "rechnung_notizen": {
      "key": "rechnung_notizen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Interne Notizen",
      "writable": true
    },
    "faelligkeitsdatum": {
      "key": "faelligkeitsdatum",
      "fulltype": "date/date",
      "kind": "date",
      "required": true,
      "label": "Fälligkeitsdatum",
      "writable": true
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "kundenverwaltung": [],
  "fahrzeugverwaltung": [
    {
      "kind": "choice",
      "field": "kraftstoff",
      "count": 6
    },
    {
      "kind": "record",
      "field": "kunde",
      "targetEntity": "kundenverwaltung"
    }
  ],
  "auftragsverwaltung": [
    {
      "kind": "choice",
      "field": "auftragstyp",
      "count": 6
    },
    {
      "kind": "choice",
      "field": "status",
      "count": 4
    },
    {
      "kind": "choice",
      "field": "prioritaet",
      "count": 3
    },
    {
      "kind": "record",
      "field": "fahrzeug",
      "targetEntity": "fahrzeugverwaltung"
    },
    {
      "kind": "record",
      "field": "kunde",
      "targetEntity": "kundenverwaltung"
    }
  ],
  "rechnungsverwaltung": [
    {
      "kind": "choice",
      "field": "mwst_satz",
      "count": 3
    },
    {
      "kind": "choice",
      "field": "zahlungsstatus",
      "count": 5
    },
    {
      "kind": "choice",
      "field": "zahlungsart",
      "count": 4
    },
    {
      "kind": "record",
      "field": "kunde",
      "targetEntity": "kundenverwaltung"
    },
    {
      "kind": "record",
      "field": "auftrag",
      "targetEntity": "auftragsverwaltung"
    }
  ]
};

/** The fields a record of this entity is recognised by (a person: first and
 *  last name; else its title-like text field) — the same choice the dashboard's
 *  enrichment makes for `<key>Name`. `useRecordSearch` resolves an applookup to
 *  this name (`ctx.ref('gast')` in `toItem`). */
export const DISPLAY_FIELDS: Record<EntityKey, string[]> = {
  "kundenverwaltung": [
    "vorname",
    "nachname"
  ],
  "fahrzeugverwaltung": [
    "kennzeichen"
  ],
  "auftragsverwaltung": [
    "auftragsnummer"
  ],
  "rechnungsverwaltung": [
    "rechnungsnummer"
  ]
};

/** The display name of a record: its display fields joined, else the first
 *  non-empty text value, else ''. */
/** A display-field value as text: strings as they are, a lookup `{ key, label }`
 *  (either door hydrates lookups to objects) by its label — an entity whose
 *  only title-like field is a lookup/select otherwise had no name at all. */
/** A date reads as a date (a target whose only readable fields are `beginn`/`ende` — Doodle KB 6),
 *  a number as a number; a record URL or a bare id is never a name (0.0.389). */
export function displayPart(v: unknown): string {
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return formatDate(s);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return formatDateTime(s);
    if (/^https?:\/\//.test(s) || /^[0-9a-f]{24}$/i.test(s)) return '';
    return s;
  }
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (v && typeof v === 'object' && 'label' in v) {
    const l = (v as { label?: unknown }).label;
    return l === null || l === undefined ? '' : String(l).trim();
  }
  return '';
}

export function displayNameOf(entity: EntityKey, fields: Record<string, unknown>): string {
  const parts = (DISPLAY_FIELDS[entity] ?? [])
    .map(k => displayPart(fields[k]))
    .filter(v => v !== '');
  if (parts.length > 0) return parts.join(' ');
  for (const [k, rule] of Object.entries(FIELD_RULES[entity] ?? {})) {
    if (rule.kind !== 'text' && rule.kind !== 'email') continue;
    const v = fields[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — the owner's policy label first (a
 *  public page's "Felder anpassen"), runtime bundle second, generated label last. */
export function labelOf(entity: EntityKey, key: string): string {
  const own = policyLabel(entity, key);
  if (own) return own;
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

/** „Nicht ausgefüllt“ for a required field, by its kind: a checkbox that is
 *  `false` is NOT filled — the person did not consent (live 03.11.2026: a
 *  consent page validated with the box unticked and the grant took it). Every
 *  other kind is isEmptyValue. */
export function isUnfilled(entity: EntityKey, key: string, v: unknown): boolean {
  if (ruleOf(entity, key)?.kind === 'bool') return v !== true;
  return isEmptyValue(v);
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}
