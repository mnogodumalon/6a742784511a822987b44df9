import type { Auftragsverwaltung, Fahrzeugverwaltung, Kundenverwaltung, Rechnungsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { SatelliteSection } from '@/components/SatelliteSection';

export interface AuftragsverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Auftragsverwaltung;
  /** N:1-Ziel „Fahrzeugverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  fahrzeugverwaltungList: Fahrzeugverwaltung[];
  /** Klick auf die Fahrzeugverwaltung-Relation → overlay.push auf dessen Detail. */
  onOpenFahrzeugverwaltung?: (record: Fahrzeugverwaltung) => void;
  /** N:1-Ziel „Kundenverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  kundenverwaltungList: Kundenverwaltung[];
  /** Klick auf die Kundenverwaltung-Relation → overlay.push auf dessen Detail. */
  onOpenKundenverwaltung?: (record: Kundenverwaltung) => void;
  /** 1:N „Rechnungsverwaltung": VOLLE Liste — der Block filtert auf diesen Record. */
  rechnungsverwaltungList: Rechnungsverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Rechnungsverwaltung-Detail (nie der Edit-Dialog). */
  onOpenRechnungsverwaltung: (record: Rechnungsverwaltung) => void;
  /** Kontextuelles „+": öffnet den Rechnungsverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddRechnungsverwaltung: () => void;
}

export function AuftragsverwaltungDetails({
  record,
  fahrzeugverwaltungList,
  onOpenFahrzeugverwaltung,
  kundenverwaltungList,
  onOpenKundenverwaltung,
  rechnungsverwaltungList,
  onOpenRechnungsverwaltung,
  onAddRechnungsverwaltung,
}: AuftragsverwaltungDetailsProps) {
  const fahrzeugTarget = fahrzeugverwaltungList.find(r => r.record_id === extractRecordId(record.fields.fahrzeug));
  const kundeTarget = kundenverwaltungList.find(r => r.record_id === extractRecordId(record.fields.kunde));
  return (
    <>
      <RecordSection title="Details" cols={2}>
        <RecordField label="Auftragsnummer" value={record.fields.auftragsnummer} format="text" />
        <RecordField label="Auftragstyp" value={record.fields.auftragstyp} format="pill" />
        <RecordField label="Arbeitsbeschreibung" value={record.fields.arbeitsbeschreibung} format="longtext" className="md:col-span-2" />
        <RecordField label="Wunschtermin" value={record.fields.wunschtermin} format="datetime" />
        <RecordField label="Status" value={record.fields.status} format="pill" />
        <RecordField label="Priorität" value={record.fields.prioritaet} format="pill" />
        <RecordField label="Geschätzter Preis (€)" value={record.fields.geschaetzter_preis} format="text" />
        <RecordField label="Interne Notizen" value={record.fields.auftrag_notizen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title="Verknüpft" cols={2}>
        <RecordRelation
          label="Fahrzeug"
          name={fahrzeugTarget?.fields.kennzeichen ?? '—'}
          meta={[fahrzeugTarget?.fields.marke, fahrzeugTarget?.fields.modell].filter(Boolean).join(' · ') || undefined}
          onClick={fahrzeugTarget && onOpenFahrzeugverwaltung ? () => onOpenFahrzeugverwaltung!(fahrzeugTarget!) : undefined}
        />
        <RecordRelation
          label="Kunde"
          name={kundeTarget?.fields.vorname ?? '—'}
          meta={[kundeTarget?.fields.telefon, kundeTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={kundeTarget && onOpenKundenverwaltung ? () => onOpenKundenverwaltung!(kundeTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title="Rechnungsverwaltung"
        items={rechnungsverwaltungList.filter(r => extractRecordId(r.fields.auftrag) === record.record_id)}
        map={r => ({ name: r.fields.rechnungsnummer ?? 'Rechnungsverwaltung', meta: r.fields.rechnungsdatum })}
        onOpen={onOpenRechnungsverwaltung}
        onAdd={onAddRechnungsverwaltung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.AUFTRAGSVERWALTUNG} recordId={record.record_id} />
    </>
  );
}
