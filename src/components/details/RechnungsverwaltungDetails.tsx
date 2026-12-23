import type { Rechnungsverwaltung, Kundenverwaltung, Auftragsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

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
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const kundeTarget = kundenverwaltungList.find(r => r.record_id === extractRecordId(record.fields.kunde));
  const auftragTarget = auftragsverwaltungList.find(r => r.record_id === extractRecordId(record.fields.auftrag));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('rechnungsverwaltung', 'rechnungsnummer')} value={record.fields.rechnungsnummer} format="text" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'rechnungsdatum')} value={record.fields.rechnungsdatum} format="date" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'nettobetrag')} value={record.fields.nettobetrag} format="text" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'mwst_satz')} value={record.fields.mwst_satz} format="pill" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'mwst_betrag')} value={record.fields.mwst_betrag} format="text" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'gesamtbetrag')} value={record.fields.gesamtbetrag} format="text" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'zahlungsstatus')} value={record.fields.zahlungsstatus} format="pill" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'zahlungsdatum')} value={record.fields.zahlungsdatum} format="date" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'zahlungsart')} value={record.fields.zahlungsart} format="pill" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'rechnung_pdf')} className="md:col-span-2">
          {record.fields.rechnung_pdf ? (
            <MediaThumbnail src={record.fields.rechnung_pdf as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('rechnungsverwaltung', 'rechnung_notizen')} value={record.fields.rechnung_notizen} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('rechnungsverwaltung', 'faelligkeitsdatum')} value={record.fields.faelligkeitsdatum} format="date" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('rechnungsverwaltung', 'kunde')}
          name={kundeTarget ? (displayNameOf('kundenverwaltung', kundeTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[kundeTarget?.fields.telefon, kundeTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={kundeTarget && onOpenKundenverwaltung ? () => onOpenKundenverwaltung!(kundeTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('rechnungsverwaltung', 'auftrag')}
          name={auftragTarget ? (displayNameOf('auftragsverwaltung', auftragTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={auftragTarget && onOpenAuftragsverwaltung ? () => onOpenAuftragsverwaltung!(auftragTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.RECHNUNGSVERWALTUNG} recordId={record.record_id} readOnly={!perms.canWrite('rechnungsverwaltung')} />
    </>
  );
}
