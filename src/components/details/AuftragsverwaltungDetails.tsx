import type { Auftragsverwaltung, Fahrzeugverwaltung, Kundenverwaltung, Rechnungsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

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
  /** 1:N „Rechnungsverwaltung" (auftrag): VOLLE Liste — der Block filtert auf diesen Record. */
  rechnungsverwaltungList: Rechnungsverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Rechnungsverwaltung-Detail (nie der Edit-Dialog). */
  onOpenRechnungsverwaltung: (record: Rechnungsverwaltung) => void;
  /** Kontextuelles „+": öffnet den Rechnungsverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddRechnungsverwaltung?: () => void;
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
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const fahrzeugTarget = fahrzeugverwaltungList.find(r => r.record_id === extractRecordId(record.fields.fahrzeug));
  const kundeTarget = kundenverwaltungList.find(r => r.record_id === extractRecordId(record.fields.kunde));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('auftragsverwaltung', 'auftragsnummer')} value={record.fields.auftragsnummer} format="text" />
        <RecordField label={fieldLabel('auftragsverwaltung', 'auftragstyp')} value={record.fields.auftragstyp} format="pill" />
        <RecordField label={fieldLabel('auftragsverwaltung', 'arbeitsbeschreibung')} value={record.fields.arbeitsbeschreibung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('auftragsverwaltung', 'wunschtermin')} value={record.fields.wunschtermin} format="datetime" />
        <RecordField label={fieldLabel('auftragsverwaltung', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('auftragsverwaltung', 'prioritaet')} value={record.fields.prioritaet} format="pill" />
        <RecordField label={fieldLabel('auftragsverwaltung', 'geschaetzter_preis')} value={record.fields.geschaetzter_preis} format="text" />
        <RecordField label={fieldLabel('auftragsverwaltung', 'auftrag_notizen')} value={record.fields.auftrag_notizen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('auftragsverwaltung', 'fahrzeug')}
          name={fahrzeugTarget ? (displayNameOf('fahrzeugverwaltung', fahrzeugTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[fahrzeugTarget?.fields.marke, fahrzeugTarget?.fields.modell].filter(Boolean).join(' · ') || undefined}
          onClick={fahrzeugTarget && onOpenFahrzeugverwaltung ? () => onOpenFahrzeugverwaltung!(fahrzeugTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('auftragsverwaltung', 'kunde')}
          name={kundeTarget ? (displayNameOf('kundenverwaltung', kundeTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[kundeTarget?.fields.telefon, kundeTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={kundeTarget && onOpenKundenverwaltung ? () => onOpenKundenverwaltung!(kundeTarget!) : undefined}
        />
      </RecordSection>

      <SatelliteSection
        title={appLabel('rechnungsverwaltung')}
        items={rechnungsverwaltungList.filter(r => extractRecordId(r.fields.auftrag) === record.record_id)}
        map={r => ({ name: displayNameOf('rechnungsverwaltung', r.fields as Record<string, unknown>) || appLabel('rechnungsverwaltung'), meta: displayPart(r.fields.rechnungsdatum) })}
        onOpen={onOpenRechnungsverwaltung}
        onAdd={onAddRechnungsverwaltung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.AUFTRAGSVERWALTUNG} recordId={record.record_id} readOnly={!perms.canWrite('auftragsverwaltung')} />
    </>
  );
}
