import type { Kundenverwaltung, Fahrzeugverwaltung, Auftragsverwaltung, Rechnungsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { SatelliteSection } from '@/components/SatelliteSection';

export interface KundenverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Kundenverwaltung;
  /** 1:N „Fahrzeugverwaltung": VOLLE Liste — der Block filtert auf diesen Record. */
  fahrzeugverwaltungList: Fahrzeugverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Fahrzeugverwaltung-Detail (nie der Edit-Dialog). */
  onOpenFahrzeugverwaltung: (record: Fahrzeugverwaltung) => void;
  /** Kontextuelles „+": öffnet den Fahrzeugverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddFahrzeugverwaltung: () => void;
  /** 1:N „Auftragsverwaltung": VOLLE Liste — der Block filtert auf diesen Record. */
  auftragsverwaltungList: Auftragsverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Auftragsverwaltung-Detail (nie der Edit-Dialog). */
  onOpenAuftragsverwaltung: (record: Auftragsverwaltung) => void;
  /** Kontextuelles „+": öffnet den Auftragsverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddAuftragsverwaltung: () => void;
  /** 1:N „Rechnungsverwaltung": VOLLE Liste — der Block filtert auf diesen Record. */
  rechnungsverwaltungList: Rechnungsverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Rechnungsverwaltung-Detail (nie der Edit-Dialog). */
  onOpenRechnungsverwaltung: (record: Rechnungsverwaltung) => void;
  /** Kontextuelles „+": öffnet den Rechnungsverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddRechnungsverwaltung: () => void;
}

export function KundenverwaltungDetails({
  record,
  fahrzeugverwaltungList,
  onOpenFahrzeugverwaltung,
  onAddFahrzeugverwaltung,
  auftragsverwaltungList,
  onOpenAuftragsverwaltung,
  onAddAuftragsverwaltung,
  rechnungsverwaltungList,
  onOpenRechnungsverwaltung,
  onAddRechnungsverwaltung,
}: KundenverwaltungDetailsProps) {
  return (
    <>
      <RecordSection title="Details" cols={2}>
        <RecordField label="Vorname" value={record.fields.vorname} format="text" />
        <RecordField label="Nachname" value={record.fields.nachname} format="text" />
        <RecordField label="Telefonnummer" value={record.fields.telefon} format="text" />
        <RecordField label="E-Mail-Adresse" value={record.fields.email} format="email" />
        <RecordField label="Straße" value={record.fields.strasse} format="text" />
        <RecordField label="Hausnummer" value={record.fields.hausnummer} format="text" />
        <RecordField label="Postleitzahl" value={record.fields.plz} format="text" />
        <RecordField label="Ort" value={record.fields.ort} format="text" />
        <RecordField label="Notizen" value={record.fields.notizen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title="Fahrzeugverwaltung"
        items={fahrzeugverwaltungList.filter(r => extractRecordId(r.fields.kunde) === record.record_id)}
        map={r => ({ name: r.fields.kennzeichen ?? 'Fahrzeugverwaltung', meta: undefined })}
        onOpen={onOpenFahrzeugverwaltung}
        onAdd={onAddFahrzeugverwaltung}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title="Auftragsverwaltung"
        items={auftragsverwaltungList.filter(r => extractRecordId(r.fields.kunde) === record.record_id)}
        map={r => ({ name: r.fields.auftragsnummer ?? 'Auftragsverwaltung', meta: r.fields.wunschtermin })}
        onOpen={onOpenAuftragsverwaltung}
        onAdd={onAddAuftragsverwaltung}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title="Rechnungsverwaltung"
        items={rechnungsverwaltungList.filter(r => extractRecordId(r.fields.kunde) === record.record_id)}
        map={r => ({ name: r.fields.rechnungsnummer ?? 'Rechnungsverwaltung', meta: r.fields.rechnungsdatum })}
        onOpen={onOpenRechnungsverwaltung}
        onAdd={onAddRechnungsverwaltung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.KUNDENVERWALTUNG} recordId={record.record_id} />
    </>
  );
}
