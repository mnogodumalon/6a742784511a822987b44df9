import type { Kundenverwaltung, Fahrzeugverwaltung, Auftragsverwaltung, Rechnungsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface KundenverwaltungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Kundenverwaltung;
  /** 1:N „Fahrzeugverwaltung" (kunde): VOLLE Liste — der Block filtert auf diesen Record. */
  fahrzeugverwaltungList: Fahrzeugverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Fahrzeugverwaltung-Detail (nie der Edit-Dialog). */
  onOpenFahrzeugverwaltung: (record: Fahrzeugverwaltung) => void;
  /** Kontextuelles „+": öffnet den Fahrzeugverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddFahrzeugverwaltung?: () => void;
  /** 1:N „Auftragsverwaltung" (kunde): VOLLE Liste — der Block filtert auf diesen Record. */
  auftragsverwaltungList: Auftragsverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Auftragsverwaltung-Detail (nie der Edit-Dialog). */
  onOpenAuftragsverwaltung: (record: Auftragsverwaltung) => void;
  /** Kontextuelles „+": öffnet den Auftragsverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddAuftragsverwaltung?: () => void;
  /** 1:N „Rechnungsverwaltung" (kunde): VOLLE Liste — der Block filtert auf diesen Record. */
  rechnungsverwaltungList: Rechnungsverwaltung[];
  /** Zeilen-Klick → overlay.push auf das Rechnungsverwaltung-Detail (nie der Edit-Dialog). */
  onOpenRechnungsverwaltung: (record: Rechnungsverwaltung) => void;
  /** Kontextuelles „+": öffnet den Rechnungsverwaltung-Dialog mit diesem Record vorgesetzt. */
  onAddRechnungsverwaltung?: () => void;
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
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('kundenverwaltung', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('kundenverwaltung', 'strasse')} value={record.fields.strasse} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'hausnummer')} value={record.fields.hausnummer} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'plz')} value={record.fields.plz} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('kundenverwaltung', 'notizen')} value={record.fields.notizen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('fahrzeugverwaltung')}
        items={fahrzeugverwaltungList.filter(r => extractRecordId(r.fields.kunde) === record.record_id)}
        map={r => ({ name: displayNameOf('fahrzeugverwaltung', r.fields as Record<string, unknown>) || appLabel('fahrzeugverwaltung'), meta: undefined })}
        onOpen={onOpenFahrzeugverwaltung}
        onAdd={onAddFahrzeugverwaltung}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('auftragsverwaltung')}
        items={auftragsverwaltungList.filter(r => extractRecordId(r.fields.kunde) === record.record_id)}
        map={r => ({ name: displayNameOf('auftragsverwaltung', r.fields as Record<string, unknown>) || appLabel('auftragsverwaltung'), meta: displayPart(r.fields.wunschtermin) })}
        onOpen={onOpenAuftragsverwaltung}
        onAdd={onAddAuftragsverwaltung}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('rechnungsverwaltung')}
        items={rechnungsverwaltungList.filter(r => extractRecordId(r.fields.kunde) === record.record_id)}
        map={r => ({ name: displayNameOf('rechnungsverwaltung', r.fields as Record<string, unknown>) || appLabel('rechnungsverwaltung'), meta: displayPart(r.fields.rechnungsdatum) })}
        onOpen={onOpenRechnungsverwaltung}
        onAdd={onAddRechnungsverwaltung}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.KUNDENVERWALTUNG} recordId={record.record_id} readOnly={!perms.canWrite('kundenverwaltung')} />
    </>
  );
}
