import type { Fahrzeugverwaltung, Kundenverwaltung, Auftragsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { SatelliteSection } from '@/components/SatelliteSection';

export interface FahrzeugverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Fahrzeugverwaltung;
  /** N:1-Ziel „Kundenverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  kundenverwaltungList: Kundenverwaltung[];
  /** Klick auf die Kundenverwaltung-Relation → overlay.push auf dessen Detail. */
  onOpenKundenverwaltung?: (record: Kundenverwaltung) => void;
  /** 1:N „Auftragsverwaltung": VOLLE Liste — der Block filtert auf diesen Record. */
  auftragsverwaltungList: Auftragsverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Auftragsverwaltung-Detail (nie der Edit-Dialog). */
  onOpenAuftragsverwaltung: (record: Auftragsverwaltung) => void;
  /** Kontextuelles „+": öffnet den Auftragsverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddAuftragsverwaltung: () => void;
}

export function FahrzeugverwaltungDetails({
  record,
  kundenverwaltungList,
  onOpenKundenverwaltung,
  auftragsverwaltungList,
  onOpenAuftragsverwaltung,
  onAddAuftragsverwaltung,
}: FahrzeugverwaltungDetailsProps) {
  const kundeTarget = kundenverwaltungList.find(r => r.record_id === extractRecordId(record.fields.kunde));
  return (
    <>
      <RecordSection title="Details" cols={2}>
        <RecordField label="Kennzeichen" value={record.fields.kennzeichen} format="text" />
        <RecordField label="Marke" value={record.fields.marke} format="text" />
        <RecordField label="Modell" value={record.fields.modell} format="text" />
        <RecordField label="Baujahr" value={record.fields.baujahr} format="text" />
        <RecordField label="Fahrzeugidentifikationsnummer (FIN)" value={record.fields.fin} format="text" />
        <RecordField label="Kilometerstand (km)" value={record.fields.kilometerstand} format="text" />
        <RecordField label="Kraftstoffart" value={record.fields.kraftstoff} format="pill" />
        <RecordField label="Notizen zum Fahrzeug" value={record.fields.fahrzeug_notizen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title="Verknüpft" cols={1}>
        <RecordRelation
          label="Kunde"
          name={kundeTarget?.fields.vorname ?? '—'}
          meta={[kundeTarget?.fields.telefon, kundeTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={kundeTarget && onOpenKundenverwaltung ? () => onOpenKundenverwaltung!(kundeTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title="Auftragsverwaltung"
        items={auftragsverwaltungList.filter(r => extractRecordId(r.fields.fahrzeug) === record.record_id)}
        map={r => ({ name: r.fields.auftragsnummer ?? 'Auftragsverwaltung', meta: r.fields.wunschtermin })}
        onOpen={onOpenAuftragsverwaltung}
        onAdd={onAddAuftragsverwaltung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.FAHRZEUGVERWALTUNG} recordId={record.record_id} />
    </>
  );
}
