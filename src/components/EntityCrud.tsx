/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'kundenverwaltung'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.kundenverwaltung.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.kundenverwaltung.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.kundenverwaltung.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.kundenverwaltung              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   kundenverwaltung: vorname, nachname, telefon, email, strasse, hausnummer, plz, ort, …  ·  ← fahrzeugverwaltung (list + contextual +) · ← auftragsverwaltung (list + contextual +) · ← rechnungsverwaltung (list + contextual +)
 *   fahrzeugverwaltung: kennzeichen, marke, modell, baujahr, fin, kilometerstand, kraftstoff, kunde, …  ·  → kundenverwaltung · ← auftragsverwaltung (list + contextual +)
 *   auftragsverwaltung: auftragsnummer, auftragstyp, arbeitsbeschreibung, wunschtermin, status, prioritaet, fahrzeug, kunde, …  ·  → fahrzeugverwaltung · → kundenverwaltung · ← rechnungsverwaltung (list + contextual +)
 *   rechnungsverwaltung: rechnungsnummer, rechnungsdatum, nettobetrag, mwst_satz, mwst_betrag, gesamtbetrag, zahlungsstatus, zahlungsdatum, …  ·  → kundenverwaltung · → auftragsverwaltung
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Kundenverwaltung, Fahrzeugverwaltung, Auftragsverwaltung, Rechnungsverwaltung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichFahrzeugverwaltung, enrichAuftragsverwaltung, enrichRechnungsverwaltung } from '@/lib/enrich';
import type { EnrichedFahrzeugverwaltung, EnrichedAuftragsverwaltung, EnrichedRechnungsverwaltung } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { KundenverwaltungDialog, type KundenverwaltungDialogDefaults } from '@/components/dialogs/KundenverwaltungDialog';
import { KundenverwaltungDetails } from '@/components/details/KundenverwaltungDetails';
import { FahrzeugverwaltungDialog, type FahrzeugverwaltungDialogDefaults } from '@/components/dialogs/FahrzeugverwaltungDialog';
import { FahrzeugverwaltungDetails } from '@/components/details/FahrzeugverwaltungDetails';
import { AuftragsverwaltungDialog, type AuftragsverwaltungDialogDefaults } from '@/components/dialogs/AuftragsverwaltungDialog';
import { AuftragsverwaltungDetails } from '@/components/details/AuftragsverwaltungDetails';
import { RechnungsverwaltungDialog, type RechnungsverwaltungDialogDefaults } from '@/components/dialogs/RechnungsverwaltungDialog';
import { RechnungsverwaltungDetails } from '@/components/details/RechnungsverwaltungDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf, displayPart } from '@/lib/journey/rules';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'kundenverwaltung'; record: Kundenverwaltung }
  | { type: 'fahrzeugverwaltung'; record: EnrichedFahrzeugverwaltung }
  | { type: 'auftragsverwaltung'; record: EnrichedAuftragsverwaltung }
  | { type: 'rechnungsverwaltung'; record: EnrichedRechnungsverwaltung };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  kundenverwaltung: EntityCrudApi<Kundenverwaltung, KundenverwaltungDialogDefaults>;
  fahrzeugverwaltung: EntityCrudApi<Fahrzeugverwaltung, FahrzeugverwaltungDialogDefaults>;
  auftragsverwaltung: EntityCrudApi<Auftragsverwaltung, AuftragsverwaltungDialogDefaults>;
  rechnungsverwaltung: EntityCrudApi<Rechnungsverwaltung, RechnungsverwaltungDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { kundenverwaltung: Kundenverwaltung[]; fahrzeugverwaltung: EnrichedFahrzeugverwaltung[]; auftragsverwaltung: EnrichedAuftragsverwaltung[]; rechnungsverwaltung: EnrichedRechnungsverwaltung[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [kundenverwaltungDialog, setKundenverwaltungDialog] = useState<{ defaults?: KundenverwaltungDialogDefaults; editing?: Kundenverwaltung } | null>(null);
  const [fahrzeugverwaltungDialog, setFahrzeugverwaltungDialog] = useState<{ defaults?: FahrzeugverwaltungDialogDefaults; editing?: Fahrzeugverwaltung } | null>(null);
  const [auftragsverwaltungDialog, setAuftragsverwaltungDialog] = useState<{ defaults?: AuftragsverwaltungDialogDefaults; editing?: Auftragsverwaltung } | null>(null);
  const [rechnungsverwaltungDialog, setRechnungsverwaltungDialog] = useState<{ defaults?: RechnungsverwaltungDialogDefaults; editing?: Rechnungsverwaltung } | null>(null);
  const enrichedFahrzeugverwaltung = useMemo(() => enrichFahrzeugverwaltung(data.fahrzeugverwaltung, { kundenverwaltungMap: data.kundenverwaltungMap }), [data.fahrzeugverwaltung, data.kundenverwaltungMap]);
  const enrichedAuftragsverwaltung = useMemo(() => enrichAuftragsverwaltung(data.auftragsverwaltung, { fahrzeugverwaltungMap: data.fahrzeugverwaltungMap, kundenverwaltungMap: data.kundenverwaltungMap }), [data.auftragsverwaltung, data.fahrzeugverwaltungMap, data.kundenverwaltungMap]);
  const enrichedRechnungsverwaltung = useMemo(() => enrichRechnungsverwaltung(data.rechnungsverwaltung, { kundenverwaltungMap: data.kundenverwaltungMap, auftragsverwaltungMap: data.auftragsverwaltungMap }), [data.rechnungsverwaltung, data.kundenverwaltungMap, data.auftragsverwaltungMap]);

  function detailKundenverwaltung(record: Kundenverwaltung, push = false) {
    const item: OverlayItem = { type: 'kundenverwaltung', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitKundenverwaltung(fields: Kundenverwaltung['fields']) {
    const editing = kundenverwaltungDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setKundenverwaltung(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateKundenverwaltungEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('kundenverwaltung')} — ${t('crud_updated')}`, async () => {
        data.setKundenverwaltung(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateKundenverwaltungEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('kundenverwaltung', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createKundenverwaltungEntry(fields);
      undoToast(`${appLabel('kundenverwaltung')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('kundenverwaltung', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailFahrzeugverwaltung(record: Fahrzeugverwaltung, push = false) {
    const rec = enrichedFahrzeugverwaltung.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'fahrzeugverwaltung', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitFahrzeugverwaltung(fields: Fahrzeugverwaltung['fields']) {
    const editing = fahrzeugverwaltungDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setFahrzeugverwaltung(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateFahrzeugverwaltungEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('fahrzeugverwaltung')} — ${t('crud_updated')}`, async () => {
        data.setFahrzeugverwaltung(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateFahrzeugverwaltungEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('fahrzeugverwaltung', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createFahrzeugverwaltungEntry(fields);
      undoToast(`${appLabel('fahrzeugverwaltung')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('fahrzeugverwaltung', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailAuftragsverwaltung(record: Auftragsverwaltung, push = false) {
    const rec = enrichedAuftragsverwaltung.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'auftragsverwaltung', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitAuftragsverwaltung(fields: Auftragsverwaltung['fields']) {
    const editing = auftragsverwaltungDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setAuftragsverwaltung(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateAuftragsverwaltungEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('auftragsverwaltung')} — ${t('crud_updated')}`, async () => {
        data.setAuftragsverwaltung(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateAuftragsverwaltungEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('auftragsverwaltung', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createAuftragsverwaltungEntry(fields);
      undoToast(`${appLabel('auftragsverwaltung')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('auftragsverwaltung', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailRechnungsverwaltung(record: Rechnungsverwaltung, push = false) {
    const rec = enrichedRechnungsverwaltung.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'rechnungsverwaltung', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitRechnungsverwaltung(fields: Rechnungsverwaltung['fields']) {
    const editing = rechnungsverwaltungDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setRechnungsverwaltung(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateRechnungsverwaltungEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('rechnungsverwaltung')} — ${t('crud_updated')}`, async () => {
        data.setRechnungsverwaltung(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateRechnungsverwaltungEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('rechnungsverwaltung', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createRechnungsverwaltungEntry(fields);
      undoToast(`${appLabel('rechnungsverwaltung')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('rechnungsverwaltung', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <KundenverwaltungDialog
        open={kundenverwaltungDialog !== null}
        onClose={() => setKundenverwaltungDialog(null)}
        onSubmit={submitKundenverwaltung}
        defaultValues={kundenverwaltungDialog?.defaults}
        recordId={kundenverwaltungDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Kundenverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Kundenverwaltung']}
      />
      <FahrzeugverwaltungDialog
        open={fahrzeugverwaltungDialog !== null}
        onClose={() => setFahrzeugverwaltungDialog(null)}
        onSubmit={submitFahrzeugverwaltung}
        defaultValues={fahrzeugverwaltungDialog?.defaults}
        recordId={fahrzeugverwaltungDialog?.editing?.record_id}
        kundenverwaltungList={data.kundenverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Fahrzeugverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Fahrzeugverwaltung']}
      />
      <AuftragsverwaltungDialog
        open={auftragsverwaltungDialog !== null}
        onClose={() => setAuftragsverwaltungDialog(null)}
        onSubmit={submitAuftragsverwaltung}
        defaultValues={auftragsverwaltungDialog?.defaults}
        recordId={auftragsverwaltungDialog?.editing?.record_id}
        fahrzeugverwaltungList={data.fahrzeugverwaltung}
        kundenverwaltungList={data.kundenverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Auftragsverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Auftragsverwaltung']}
      />
      <RechnungsverwaltungDialog
        open={rechnungsverwaltungDialog !== null}
        onClose={() => setRechnungsverwaltungDialog(null)}
        onSubmit={submitRechnungsverwaltung}
        defaultValues={rechnungsverwaltungDialog?.defaults}
        recordId={rechnungsverwaltungDialog?.editing?.record_id}
        kundenverwaltungList={data.kundenverwaltung}
        auftragsverwaltungList={data.auftragsverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Rechnungsverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Rechnungsverwaltung']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'kundenverwaltung') {
            return (
              <>
                <RecordHeader title={displayNameOf('kundenverwaltung', top.record.fields as Record<string, unknown>) || appLabel('kundenverwaltung')} subtitle={undefined} />
                <KundenverwaltungDetails
                  record={top.record}
                  fahrzeugverwaltungList={data.fahrzeugverwaltung}
                  onOpenFahrzeugverwaltung={(r) => detailFahrzeugverwaltung(r, true)}
                  onAddFahrzeugverwaltung={perms.canWrite('fahrzeugverwaltung') ? () => setFahrzeugverwaltungDialog({ defaults: { kunde: createRecordUrl(APP_IDS.KUNDENVERWALTUNG, top.record.record_id) } }) : undefined}
                  auftragsverwaltungList={data.auftragsverwaltung}
                  onOpenAuftragsverwaltung={(r) => detailAuftragsverwaltung(r, true)}
                  onAddAuftragsverwaltung={perms.canWrite('auftragsverwaltung') ? () => setAuftragsverwaltungDialog({ defaults: { kunde: createRecordUrl(APP_IDS.KUNDENVERWALTUNG, top.record.record_id) } }) : undefined}
                  rechnungsverwaltungList={data.rechnungsverwaltung}
                  onOpenRechnungsverwaltung={(r) => detailRechnungsverwaltung(r, true)}
                  onAddRechnungsverwaltung={perms.canWrite('rechnungsverwaltung') ? () => setRechnungsverwaltungDialog({ defaults: { kunde: createRecordUrl(APP_IDS.KUNDENVERWALTUNG, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'fahrzeugverwaltung') {
            return (
              <>
                <RecordHeader title={displayNameOf('fahrzeugverwaltung', top.record.fields as Record<string, unknown>) || appLabel('fahrzeugverwaltung')} subtitle={undefined} />
                <FahrzeugverwaltungDetails
                  record={top.record}
                  kundenverwaltungList={data.kundenverwaltung}
                  onOpenKundenverwaltung={(r) => detailKundenverwaltung(r, true)}
                  auftragsverwaltungList={data.auftragsverwaltung}
                  onOpenAuftragsverwaltung={(r) => detailAuftragsverwaltung(r, true)}
                  onAddAuftragsverwaltung={perms.canWrite('auftragsverwaltung') ? () => setAuftragsverwaltungDialog({ defaults: { fahrzeug: createRecordUrl(APP_IDS.FAHRZEUGVERWALTUNG, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'auftragsverwaltung') {
            return (
              <>
                <RecordHeader title={displayNameOf('auftragsverwaltung', top.record.fields as Record<string, unknown>) || appLabel('auftragsverwaltung')} subtitle={top.record.fields.wunschtermin ? formatDate(top.record.fields.wunschtermin) : undefined} />
                <AuftragsverwaltungDetails
                  record={top.record}
                  fahrzeugverwaltungList={data.fahrzeugverwaltung}
                  onOpenFahrzeugverwaltung={(r) => detailFahrzeugverwaltung(r, true)}
                  kundenverwaltungList={data.kundenverwaltung}
                  onOpenKundenverwaltung={(r) => detailKundenverwaltung(r, true)}
                  rechnungsverwaltungList={data.rechnungsverwaltung}
                  onOpenRechnungsverwaltung={(r) => detailRechnungsverwaltung(r, true)}
                  onAddRechnungsverwaltung={perms.canWrite('rechnungsverwaltung') ? () => setRechnungsverwaltungDialog({ defaults: { auftrag: createRecordUrl(APP_IDS.AUFTRAGSVERWALTUNG, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'rechnungsverwaltung') {
            return (
              <>
                <RecordHeader title={displayNameOf('rechnungsverwaltung', top.record.fields as Record<string, unknown>) || appLabel('rechnungsverwaltung')} subtitle={top.record.fields.rechnungsdatum ? formatDate(top.record.fields.rechnungsdatum) : undefined} />
                <RechnungsverwaltungDetails
                  record={top.record}
                  kundenverwaltungList={data.kundenverwaltung}
                  onOpenKundenverwaltung={(r) => detailKundenverwaltung(r, true)}
                  auftragsverwaltungList={data.auftragsverwaltung}
                  onOpenAuftragsverwaltung={(r) => detailAuftragsverwaltung(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'kundenverwaltung') return perms.canWrite('kundenverwaltung');
          if (top.type === 'fahrzeugverwaltung') return perms.canWrite('fahrzeugverwaltung');
          if (top.type === 'auftragsverwaltung') return perms.canWrite('auftragsverwaltung');
          if (top.type === 'rechnungsverwaltung') return perms.canWrite('rechnungsverwaltung');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'kundenverwaltung') setKundenverwaltungDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'fahrzeugverwaltung') setFahrzeugverwaltungDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'auftragsverwaltung') setAuftragsverwaltungDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'rechnungsverwaltung') setRechnungsverwaltungDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    kundenverwaltung: {
      openCreate: (defaults?: KundenverwaltungDialogDefaults) => (perms.canWrite('kundenverwaltung') ? setKundenverwaltungDialog({ defaults }) : refuse()),
      openEdit: (record: Kundenverwaltung) => (perms.canWrite('kundenverwaltung') ? setKundenverwaltungDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Kundenverwaltung) => detailKundenverwaltung(record, false),
      canWrite: perms.canWrite('kundenverwaltung'),
    },
    fahrzeugverwaltung: {
      openCreate: (defaults?: FahrzeugverwaltungDialogDefaults) => (perms.canWrite('fahrzeugverwaltung') ? setFahrzeugverwaltungDialog({ defaults }) : refuse()),
      openEdit: (record: Fahrzeugverwaltung) => (perms.canWrite('fahrzeugverwaltung') ? setFahrzeugverwaltungDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Fahrzeugverwaltung) => detailFahrzeugverwaltung(record, false),
      canWrite: perms.canWrite('fahrzeugverwaltung'),
    },
    auftragsverwaltung: {
      openCreate: (defaults?: AuftragsverwaltungDialogDefaults) => (perms.canWrite('auftragsverwaltung') ? setAuftragsverwaltungDialog({ defaults }) : refuse()),
      openEdit: (record: Auftragsverwaltung) => (perms.canWrite('auftragsverwaltung') ? setAuftragsverwaltungDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Auftragsverwaltung) => detailAuftragsverwaltung(record, false),
      canWrite: perms.canWrite('auftragsverwaltung'),
    },
    rechnungsverwaltung: {
      openCreate: (defaults?: RechnungsverwaltungDialogDefaults) => (perms.canWrite('rechnungsverwaltung') ? setRechnungsverwaltungDialog({ defaults }) : refuse()),
      openEdit: (record: Rechnungsverwaltung) => (perms.canWrite('rechnungsverwaltung') ? setRechnungsverwaltungDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Rechnungsverwaltung) => detailRechnungsverwaltung(record, false),
      canWrite: perms.canWrite('rechnungsverwaltung'),
    },
    enriched: { kundenverwaltung: data.kundenverwaltung, fahrzeugverwaltung: enrichedFahrzeugverwaltung, auftragsverwaltung: enrichedAuftragsverwaltung, rechnungsverwaltung: enrichedRechnungsverwaltung },
  };
}
