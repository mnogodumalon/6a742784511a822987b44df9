import type { Auftragsverwaltung, Fahrzeugverwaltung, Rechnungsverwaltung } from './app';

export type EnrichedFahrzeugverwaltung = Fahrzeugverwaltung & {
  kundeName: string;
};

export type EnrichedAuftragsverwaltung = Auftragsverwaltung & {
  fahrzeugName: string;
  kundeName: string;
};

export type EnrichedRechnungsverwaltung = Rechnungsverwaltung & {
  kundeName: string;
  auftragName: string;
};
