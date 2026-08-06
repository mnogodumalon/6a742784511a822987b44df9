import type { Rechnungsverwaltung, Kundenverwaltung, Auftragsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';

export interface RechnungsverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Rechnungsverwaltung;
  /** N:1-Ziel „Kundenverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  kundenverwaltungList: Kundenverwaltung[];
  /** Klick auf die Kundenverwaltung-Relation → overlay.push auf dessen Detail. */
  onOpenKundenverwaltung?: (record: Kundenverwaltung) => void;
  /** N:1-Ziel „Auftragsverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  auftragsverwaltungList: Auftragsverwaltung[];
  /** Klick auf die Auftragsverwaltung-Relation → overlay.push auf dessen Detail. */
  onOpenAuftragsverwaltung?: (record: Auftragsverwaltung) => void;
}

export function RechnungsverwaltungDetails({
  record,
  kundenverwaltungList,
  onOpenKundenverwaltung,
  auftragsverwaltungList,
  onOpenAuftragsverwaltung,
}: RechnungsverwaltungDetailsProps) {
  const kundeTarget = kundenverwaltungList.find(r => r.record_id === extractRecordId(record.fields.kunde));
  const auftragTarget = auftragsverwaltungList.find(r => r.record_id === extractRecordId(record.fields.auftrag));
  return (
    <>
      <RecordSection title="Details" cols={2}>
        <RecordField label="Rechnungsnummer" value={record.fields.rechnungsnummer} format="text" />
        <RecordField label="Rechnungsdatum" value={record.fields.rechnungsdatum} format="date" />
        <RecordField label="Nettobetrag (€)" value={record.fields.nettobetrag} format="text" />
        <RecordField label="Mehrwertsteuersatz" value={record.fields.mwst_satz} format="pill" />
        <RecordField label="Mehrwertsteuerbetrag (€)" value={record.fields.mwst_betrag} format="text" />
        <RecordField label="Gesamtbetrag (€)" value={record.fields.gesamtbetrag} format="text" />
        <RecordField label="Zahlungsstatus" value={record.fields.zahlungsstatus} format="pill" />
        <RecordField label="Zahlungsdatum" value={record.fields.zahlungsdatum} format="date" />
        <RecordField label="Zahlungsart" value={record.fields.zahlungsart} format="pill" />
        <RecordField label="Rechnungs-PDF" className="md:col-span-2">
          {record.fields.rechnung_pdf ? (
            <MediaThumbnail src={record.fields.rechnung_pdf as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label="Interne Notizen" value={record.fields.rechnung_notizen} format="longtext" className="md:col-span-2" />
        <RecordField label="Fälligkeitsdatum" value={record.fields.faelligkeitsdatum} format="date" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title="Verknüpft" cols={2}>
        <RecordRelation
          label="Kunde"
          name={kundeTarget?.fields.vorname ?? '—'}
          meta={[kundeTarget?.fields.telefon, kundeTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={kundeTarget && onOpenKundenverwaltung ? () => onOpenKundenverwaltung!(kundeTarget!) : undefined}
        />
        <RecordRelation
          label="Zugehöriger Auftrag"
          name={auftragTarget?.fields.auftragsnummer ?? '—'}
          meta={undefined}
          onClick={auftragTarget && onOpenAuftragsverwaltung ? () => onOpenAuftragsverwaltung!(auftragTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.RECHNUNGSVERWALTUNG} recordId={record.record_id} />
    </>
  );
}
