import type { EnrichedAuftragsverwaltung, EnrichedFahrzeugverwaltung, EnrichedRechnungsverwaltung } from '@/types/enriched';
import type { Auftragsverwaltung, Fahrzeugverwaltung, Kundenverwaltung, Rechnungsverwaltung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface FahrzeugverwaltungMaps {
  kundenverwaltungMap: Map<string, Kundenverwaltung>;
}

export function enrichFahrzeugverwaltung(
  fahrzeugverwaltung: Fahrzeugverwaltung[],
  maps: FahrzeugverwaltungMaps
): EnrichedFahrzeugverwaltung[] {
  return fahrzeugverwaltung.map(r => ({
    ...r,
    kundeName: resolveDisplay(r.fields.kunde, maps.kundenverwaltungMap, 'vorname', 'nachname'),
  }));
}

interface AuftragsverwaltungMaps {
  fahrzeugverwaltungMap: Map<string, Fahrzeugverwaltung>;
  kundenverwaltungMap: Map<string, Kundenverwaltung>;
}

export function enrichAuftragsverwaltung(
  auftragsverwaltung: Auftragsverwaltung[],
  maps: AuftragsverwaltungMaps
): EnrichedAuftragsverwaltung[] {
  return auftragsverwaltung.map(r => ({
    ...r,
    fahrzeugName: resolveDisplay(r.fields.fahrzeug, maps.fahrzeugverwaltungMap, 'kennzeichen'),
    kundeName: resolveDisplay(r.fields.kunde, maps.kundenverwaltungMap, 'vorname', 'nachname'),
  }));
}

interface RechnungsverwaltungMaps {
  kundenverwaltungMap: Map<string, Kundenverwaltung>;
  auftragsverwaltungMap: Map<string, Auftragsverwaltung>;
}

export function enrichRechnungsverwaltung(
  rechnungsverwaltung: Rechnungsverwaltung[],
  maps: RechnungsverwaltungMaps
): EnrichedRechnungsverwaltung[] {
  return rechnungsverwaltung.map(r => ({
    ...r,
    kundeName: resolveDisplay(r.fields.kunde, maps.kundenverwaltungMap, 'vorname', 'nachname'),
    auftragName: resolveDisplay(r.fields.auftrag, maps.auftragsverwaltungMap, 'auftragsnummer'),
  }));
}
