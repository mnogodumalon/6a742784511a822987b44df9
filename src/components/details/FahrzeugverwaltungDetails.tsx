import type { Fahrzeugverwaltung, Kundenverwaltung, Auftragsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface FahrzeugverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Fahrzeugverwaltung;
  /** N:1-Ziel „Kundenverwaltung": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  kundenverwaltungList: Kundenverwaltung[];
  /** Klick auf die Kundenverwaltung-Relation → overlay.push auf dessen Detail. */
  onOpenKundenverwaltung?: (record: Kundenverwaltung) => void;
  /** 1:N „Auftragsverwaltung" (fahrzeug): VOLLE Liste — der Block filtert auf diesen Record. */
  auftragsverwaltungList: Auftragsverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Auftragsverwaltung-Detail (nie der Edit-Dialog). */
  onOpenAuftragsverwaltung: (record: Auftragsverwaltung) => void;
  /** Kontextuelles „+": öffnet den Auftragsverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddAuftragsverwaltung?: () => void;
}

export function FahrzeugverwaltungDetails({
  record,
  kundenverwaltungList,
  onOpenKundenverwaltung,
  auftragsverwaltungList,
  onOpenAuftragsverwaltung,
  onAddAuftragsverwaltung,
}: FahrzeugverwaltungDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const kundeTarget = kundenverwaltungList.find(r => r.record_id === extractRecordId(record.fields.kunde));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'kennzeichen')} value={record.fields.kennzeichen} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'marke')} value={record.fields.marke} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'modell')} value={record.fields.modell} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'baujahr')} value={record.fields.baujahr} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'fin')} value={record.fields.fin} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'kilometerstand')} value={record.fields.kilometerstand} format="text" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'kraftstoff')} value={record.fields.kraftstoff} format="pill" />
        <RecordField label={fieldLabel('fahrzeugverwaltung', 'fahrzeug_notizen')} value={record.fields.fahrzeug_notizen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('fahrzeugverwaltung', 'kunde')}
          name={kundeTarget ? (displayNameOf('kundenverwaltung', kundeTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[kundeTarget?.fields.telefon, kundeTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={kundeTarget && onOpenKundenverwaltung ? () => onOpenKundenverwaltung!(kundeTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('auftragsverwaltung')}
        items={auftragsverwaltungList.filter(r => extractRecordId(r.fields.fahrzeug) === record.record_id)}
        map={r => ({ name: displayNameOf('auftragsverwaltung', r.fields as Record<string, unknown>) || appLabel('auftragsverwaltung'), meta: displayPart(r.fields.wunschtermin) })}
        onOpen={onOpenAuftragsverwaltung}
        onAdd={onAddAuftragsverwaltung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.FAHRZEUGVERWALTUNG} recordId={record.record_id} readOnly={!perms.canWrite('fahrzeugverwaltung')} />
    </>
  );
}
