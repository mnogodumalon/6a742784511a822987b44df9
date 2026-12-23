import { useState, useMemo, useCallback } from 'react';
import { format, parseISO, isBefore, startOfDay } from 'date-fns';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichFahrzeugverwaltung, enrichAuftragsverwaltung, enrichRechnungsverwaltung } from '@/lib/enrich';
import type { EnrichedAuftragsverwaltung, EnrichedRechnungsverwaltung } from '@/types/enriched';
import type { Kundenverwaltung, Fahrzeugverwaltung, Auftragsverwaltung, Rechnungsverwaltung } from '@/types/app';
import { APP_IDS, LOOKUP_OPTIONS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { formatDate, formatCurrency } from '@/lib/formatters';
import { DashboardSkeleton, DashboardError } from '@/components/DashboardStates';
import { DashboardGrid } from '@/components/DashboardGrid';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { KanbanWidget } from '@/components/widgets/KanbanWidget';
import type { KanbanCard } from '@/components/widgets/KanbanWidget';
import {
  useRecordOverlayStack,
  RecordOverlayHost,
  RecordHeader,
} from '@/components/widgets/RecordView';
import { AuftragsverwaltungDetails } from '@/components/details/AuftragsverwaltungDetails';
import { FahrzeugverwaltungDetails } from '@/components/details/FahrzeugverwaltungDetails';
import { KundenverwaltungDetails } from '@/components/details/KundenverwaltungDetails';
import { RechnungsverwaltungDetails } from '@/components/details/RechnungsverwaltungDetails';
import { AuftragsverwaltungDialog } from '@/components/dialogs/AuftragsverwaltungDialog';
import type { AuftragsverwaltungDialogDefaults } from '@/components/dialogs/AuftragsverwaltungDialog';
import { RechnungsverwaltungDialog } from '@/components/dialogs/RechnungsverwaltungDialog';
import type { RechnungsverwaltungDialogDefaults } from '@/components/dialogs/RechnungsverwaltungDialog';
import { FahrzeugverwaltungDialog } from '@/components/dialogs/FahrzeugverwaltungDialog';
import type { FahrzeugverwaltungDialogDefaults } from '@/components/dialogs/FahrzeugverwaltungDialog';
import { KundenverwaltungDialog } from '@/components/dialogs/KundenverwaltungDialog';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import {
  IconAlertTriangle,
  IconFileInvoice,
  IconTool,
  IconCar,
  IconUser,
  IconPlus,
  IconStarFilled,
} from '@tabler/icons-react';
import { dateFnsLocale, tx } from '@/i18n';

// ─── overlay item union ───────────────────────────────────────────────────────
type OverlayItem =
  | { type: 'auftrag'; record: EnrichedAuftragsverwaltung }
  | { type: 'rechnung'; record: EnrichedRechnungsverwaltung }
  | { type: 'fahrzeug'; record: Fahrzeugverwaltung }
  | { type: 'kunde'; record: Kundenverwaltung };

export default function DashboardOverview() {
  const clock = useClock();

  const {
    kundenverwaltung,
    fahrzeugverwaltung, setFahrzeugverwaltung,
    auftragsverwaltung, setAuftragsverwaltung,
    rechnungsverwaltung, setRechnungsverwaltung,
    kundenverwaltungMap, fahrzeugverwaltungMap, auftragsverwaltungMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedFahrzeugverwaltung = enrichFahrzeugverwaltung(fahrzeugverwaltung, { kundenverwaltungMap });
  const enrichedAuftragsverwaltung = enrichAuftragsverwaltung(auftragsverwaltung, { fahrzeugverwaltungMap, kundenverwaltungMap });
  const enrichedRechnungsverwaltung = enrichRechnungsverwaltung(rechnungsverwaltung, { kundenverwaltungMap, auftragsverwaltungMap });

  const overlay = useRecordOverlayStack<OverlayItem>();

  // ─── Dialog state ─────────────────────────────────────────────────────────
  const [auftragDialogOpen, setAuftragDialogOpen] = useState(false);
  const [auftragDefaults, setAuftragDefaults] = useState<AuftragsverwaltungDialogDefaults | undefined>();
  const [editingAuftrag, setEditingAuftrag] = useState<EnrichedAuftragsverwaltung | undefined>();

  const [rechnungDialogOpen, setRechnungDialogOpen] = useState(false);
  const [rechnungDefaults, setRechnungDefaults] = useState<RechnungsverwaltungDialogDefaults | undefined>();
  const [editingRechnung, setEditingRechnung] = useState<EnrichedRechnungsverwaltung | undefined>();

  const [fahrzeugDialogOpen, setFahrzeugDialogOpen] = useState(false);
  const [fahrzeugDefaults, setFahrzeugDefaults] = useState<FahrzeugverwaltungDialogDefaults | undefined>();
  const [editingFahrzeug, setEditingFahrzeug] = useState<Fahrzeugverwaltung | undefined>();

  const [kundeDialogOpen, setKundeDialogOpen] = useState(false);

  // ─── Jahresinspektion Schnell-Anlegen ─────────────────────────────────────
  const [selectedFahrzeugId, setSelectedFahrzeugId] = useState<string>('');

  const openJahresinspektion = useCallback(() => {
    if (!selectedFahrzeugId) return;
    const fahrzeug = fahrzeugverwaltung.find(f => f.record_id === selectedFahrzeugId);
    if (!fahrzeug) return;
    const kundeId = extractRecordId(fahrzeug.fields.kunde);
    setAuftragDefaults({
      fahrzeug: selectedFahrzeugId,
      kunde: kundeId ?? undefined,
      auftragstyp: 'jahresinspektion',
      arbeitsbeschreibung: tx('Jahresinspektion nach Herstellervorgabe'),
      status: 'offen',
    });
    setEditingAuftrag(undefined);
    setAuftragDialogOpen(true);
  }, [selectedFahrzeugId, fahrzeugverwaltung]);

  // ─── Status advance helper ────────────────────────────────────────────────
  const advanceAuftragStatus = useCallback((auftrag: EnrichedAuftragsverwaltung) => {
    const currentKey = auftrag.fields.status?.key;
    const nextKey =
      currentKey === 'offen' ? 'in_bearbeitung' :
      currentKey === 'in_bearbeitung' ? 'abgeschlossen' :
      null;
    if (!nextKey) return;
    const nextLabel =
      nextKey === 'in_bearbeitung' ? tx('In Bearbeitung') : tx('Abgeschlossen');
    const prevKey = currentKey;
    const prevLabel = auftrag.fields.status?.label ?? prevKey;

    // Optimistic update
    setAuftragsverwaltung(prev =>
      prev.map(a => a.record_id === auftrag.record_id
        ? { ...a, fields: { ...a.fields, status: { key: nextKey, label: nextLabel } } }
        : a
      )
    );

    LivingAppsService.updateAuftragsverwaltungEntry(auftrag.record_id, { status: nextKey }).catch(() => {
      fetchAll();
    });

    undoToast(tx`Auftrag ${auftrag.fields.auftragsnummer ?? ''} → ${nextLabel}`, () => {
      setAuftragsverwaltung(prev =>
        prev.map(a => a.record_id === auftrag.record_id
          ? { ...a, fields: { ...a.fields, status: { key: prevKey!, label: prevLabel! } } }
          : a
        )
      );
      LivingAppsService.updateAuftragsverwaltungEntry(auftrag.record_id, { status: prevKey! }).catch(() => fetchAll());
    });
  }, [setAuftragsverwaltung, fetchAll]);

  // ─── Mark invoice as paid ─────────────────────────────────────────────────
  const markRechnungBezahlt = useCallback((rechnung: EnrichedRechnungsverwaltung) => {
    const prevStatus = rechnung.fields.zahlungsstatus;
    setRechnungsverwaltung(prev =>
      prev.map(r => r.record_id === rechnung.record_id
        ? { ...r, fields: { ...r.fields, zahlungsstatus: { key: 'bezahlt', label: tx('Bezahlt') } } }
        : r
      )
    );
    LivingAppsService.updateRechnungsverwaltungEntry(rechnung.record_id, {
      zahlungsstatus: 'bezahlt',
      zahlungsdatum: format(clock, 'yyyy-MM-dd'),
    }).catch(() => fetchAll());

    undoToast(tx`Rechnung ${rechnung.fields.rechnungsnummer ?? ''} als bezahlt markiert`, () => {
      setRechnungsverwaltung(prev =>
        prev.map(r => r.record_id === rechnung.record_id
          ? { ...r, fields: { ...r.fields, zahlungsstatus: prevStatus } }
          : r
        )
      );
      LivingAppsService.updateRechnungsverwaltungEntry(rechnung.record_id, {
        zahlungsstatus: prevStatus?.key ?? 'offen',
      }).catch(() => fetchAll());
    });
  }, [setRechnungsverwaltung, fetchAll, clock]);

  // ─── Kanban card move ─────────────────────────────────────────────────────
  const onCardMove = useCallback((cardId: string, newColumn: string) => {
    const auftrag = enrichedAuftragsverwaltung.find(a => a.record_id === cardId);
    if (!auftrag) return;
    const columnLabels: Record<string, string> = {
      offen: 'Offen',
      in_bearbeitung: tx('In Bearbeitung'),
      abgeschlossen: 'Abgeschlossen',
      storniert: 'Storniert',
    };
    const prevKey = auftrag.fields.status?.key;
    const prevLabel = auftrag.fields.status?.label ?? prevKey ?? '';

    setAuftragsverwaltung(prev =>
      prev.map(a => a.record_id === cardId
        ? { ...a, fields: { ...a.fields, status: { key: newColumn, label: columnLabels[newColumn] ?? newColumn } } }
        : a
      )
    );

    LivingAppsService.updateAuftragsverwaltungEntry(cardId, { status: newColumn }).catch(() => fetchAll());

    undoToast(
      `${auftrag.fields.auftragsnummer ?? tx('Auftrag')} → ${columnLabels[newColumn] ?? newColumn}`,
      () => {
        setAuftragsverwaltung(prev =>
          prev.map(a => a.record_id === cardId
            ? { ...a, fields: { ...a.fields, status: { key: prevKey!, label: prevLabel! } } }
            : a
          )
        );
        LivingAppsService.updateAuftragsverwaltungEntry(cardId, { status: prevKey! }).catch(() => fetchAll());
      }
    );
  }, [enrichedAuftragsverwaltung, setAuftragsverwaltung, fetchAll]);

  // ─── Derived data (below hooks) ───────────────────────────────────────────
  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const today = startOfDay(clock);
  const todayStr = format(clock, 'yyyy-MM-dd');

  // Überfällige Rechnungen
  const ueberfaelligeRechnungen = enrichedRechnungsverwaltung.filter(r => {
    const status = r.fields.zahlungsstatus?.key;
    if (status === 'bezahlt' || status === 'storniert') return false;
    const faellig = r.fields.faelligkeitsdatum;
    if (!faellig) return false;
    try { return isBefore(parseISO(faellig), today); } catch { return false; }
  }).sort((a, b) => (a.fields.faelligkeitsdatum ?? '').localeCompare(b.fields.faelligkeitsdatum ?? ''));

  // Offene Aufträge
  const offeneAuftraege = enrichedAuftragsverwaltung.filter(a =>
    a.fields.status?.key === 'offen' || a.fields.status?.key === 'in_bearbeitung'
  );

  // KPIs
  const offenCount = enrichedAuftragsverwaltung.filter(a => a.fields.status?.key === 'offen').length;
  const inBearbeitungCount = enrichedAuftragsverwaltung.filter(a => a.fields.status?.key === 'in_bearbeitung').length;
  const abgeschlossenHeute = enrichedAuftragsverwaltung.filter(a => {
    if (a.fields.status?.key !== 'abgeschlossen') return false;
    return (a.updatedat ?? a.createdat ?? '').startsWith(todayStr);
  }).length;

  // Context line
  const naechsterTermin = enrichedAuftragsverwaltung
    .filter(a => a.fields.wunschtermin && a.fields.status?.key !== 'abgeschlossen' && a.fields.status?.key !== 'storniert')
    .sort((a, b) => (a.fields.wunschtermin ?? '').localeCompare(b.fields.wunschtermin ?? ''))
    .find(a => (a.fields.wunschtermin ?? '') >= format(clock, "yyyy-MM-dd'T'HH:mm"));

  const contextLine = (() => {
    if (offeneAuftraege.length === 0 && ueberfaelligeRechnungen.length === 0) {
      return tx('Alles erledigt — keine offenen Aufträge oder Mahnungen.');
    }
    const parts: string[] = [];
    if (offeneAuftraege.length > 0) {
      const namen_ = namen(offeneAuftraege.map(a => a.kundeName).filter(Boolean));
      parts.push(tx`${offeneAuftraege.length} offene Aufträge (${namen_})`);
    }
    if (ueberfaelligeRechnungen.length > 0) {
      const namen_ = namen(ueberfaelligeRechnungen.map(r => r.kundeName).filter(Boolean));
      parts.push(tx`${ueberfaelligeRechnungen.length} überfällige Rechnung${ueberfaelligeRechnungen.length > 1 ? 'en' : ''} (${namen_})`);
    }
    if (naechsterTermin) {
      const wann = (() => {
        try {
          return format(parseISO(naechsterTermin.fields.wunschtermin!), 'EEE HH:mm', { locale: dateFnsLocale() });
        } catch { return ''; }
      })();
      if (wann) parts.push(tx`nächster Termin ${wann} · ${naechsterTermin.fahrzeugName || naechsterTermin.kundeName}`);
    }
    return parts.join(' · ');
  })();

  // Kanban columns
  const kanbanColumns = (LOOKUP_OPTIONS['auftragsverwaltung']?.['status'] ?? []).map(o => ({
    key: o.key,
    label: o.label,
    tone: o.key === 'offen' ? ('warning' as const)
        : o.key === 'in_bearbeitung' ? ('primary' as const)
        : o.key === 'abgeschlossen' ? ('success' as const)
        : ('default' as const),
  }));

  // Kanban cards
  const kanbanCards: KanbanCard[] = enrichedAuftragsverwaltung
    .filter(a => a.fields.status?.key !== 'storniert')
    .sort((a, b) => (a.fields.wunschtermin ?? '').localeCompare(b.fields.wunschtermin ?? ''))
    .map(a => ({
      id: a.record_id,
      column: a.fields.status?.key ?? 'offen',
      title: (
        <span className="font-medium truncate">
          {a.fields.auftragsnummer ?? '—'}
          {a.fields.prioritaet?.key === 'hoch' && (
            <IconStarFilled size={11} className="inline ml-1 text-destructive shrink-0" />
          )}
        </span>
      ),
      subtitle: (
        <span className="text-xs text-muted-foreground truncate flex flex-col gap-0.5">
          <span>{a.fahrzeugName || '—'} · {a.kundeName || '—'}</span>
          {a.fields.wunschtermin && (
            <span>
              {(() => {
                try { return format(parseISO(a.fields.wunschtermin), 'dd.MM. HH:mm', { locale: dateFnsLocale() }); }
                catch { return a.fields.wunschtermin; }
              })()}
            </span>
          )}
        </span>
      ),
      tone: a.fields.prioritaet?.key === 'hoch' ? ('warning' as const) : ('default' as const),
    }));

  // Überfällige Rechnungen für WorkList
  const ueberfaelligItems = ueberfaelligeRechnungen.map(r => {
    const days = (() => {
      try {
        const diff = Math.floor((today.getTime() - parseISO(r.fields.faelligkeitsdatum!).getTime()) / 86400000);
        return diff;
      } catch { return 0; }
    })();
    return {
      id: r.record_id,
      title: `${r.kundeName || r.fields.rechnungsnummer || '—'}`,
      secondLine: (
        <>
          <span className="font-medium text-destructive">
            {tx('Überfällig')} {days > 0 ? tx`seit ${days} Tag${days > 1 ? 'en' : ''}` : 'heute'}
          </span>
          <span className="text-muted-foreground"> · {formatCurrency(r.fields.gesamtbetrag)} · {r.fields.rechnungsnummer}</span>
        </>
      ),
      action: {
        label: tx('✓ Bezahlt'),
        onClick: () => markRechnungBezahlt(r),
      },
    };
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {gruss(clock)}
          </h1>
          <p className="text-muted-foreground mt-0.5 text-sm">{contextLine}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => { setAuftragDefaults({ status: 'offen' }); setEditingAuftrag(undefined); setAuftragDialogOpen(true); }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shrink-0"
          >
            <IconPlus size={16} className="shrink-0" />
            {tx('Neuer Auftrag')}
          </button>
        </div>
      </div>

      <DashboardGrid
        variant="wide"
        hero={ueberfaelligeRechnungen.length > 0 ? (
          <HeroBanner
            icon={<IconAlertTriangle size={18} />}
            action={{
              label: tx('Als bezahlt markieren'),
              onClick: () => markRechnungBezahlt(ueberfaelligeRechnungen[0]),
            }}
          >
            <b>{namen(ueberfaelligeRechnungen.map(r => r.kundeName).filter(Boolean))}</b>
            {ueberfaelligeRechnungen.length === 1
              ? tx` — Rechnung ${ueberfaelligeRechnungen[0].fields.rechnungsnummer ?? ''} über ${formatCurrency(ueberfaelligeRechnungen[0].fields.gesamtbetrag)} ist überfällig (fällig ${formatDate(ueberfaelligeRechnungen[0].fields.faelligkeitsdatum)}).`
              : tx` — ${ueberfaelligeRechnungen.length} Rechnungen überfällig. Älteste: ${formatDate(ueberfaelligeRechnungen[0].fields.faelligkeitsdatum)}.`
            }
          </HeroBanner>
        ) : undefined}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Offen')}
              value={offenCount}
              icon={<IconTool size={16} />}
              tone={offenCount > 0 ? 'warning' : 'default'}
            />
            <StatStripItem
              title={tx('In Bearbeitung')}
              value={inBearbeitungCount}
              icon={<IconTool size={16} />}
              tone={inBearbeitungCount > 0 ? 'primary' : 'default'}
            />
            <StatStripItem
              title={tx('Heute abgeschlossen')}
              value={abgeschlossenHeute}
              icon={<IconTool size={16} />}
              tone={abgeschlossenHeute > 0 ? 'success' : 'default'}
            />
            <StatStripItem
              title={tx('Offene Mahnungen')}
              value={ueberfaelligeRechnungen.length}
              icon={<IconFileInvoice size={16} />}
              tone={ueberfaelligeRechnungen.length > 0 ? 'destructive' : 'default'}
            />
          </StatStrip>
        }
        primary={
          <KanbanWidget
            columns={kanbanColumns}
            cards={kanbanCards}
            defaultCollapsed={['storniert']}
            onCardClick={card => {
              const auftrag = enrichedAuftragsverwaltung.find(a => a.record_id === card.id);
              if (auftrag) overlay.replace({ type: 'auftrag', record: auftrag });
            }}
            onCardMove={onCardMove}
            onAddCard={colKey => {
              setAuftragDefaults({ status: colKey });
              setEditingAuftrag(undefined);
              setAuftragDialogOpen(true);
            }}
          />
        }
        aside={
          <>
            {/* Überfällige Rechnungen */}
            <WorkList
              title={tx('Überfällige Rechnungen')}
              items={ueberfaelligItems}
              onItemClick={id => {
                const r = enrichedRechnungsverwaltung.find(r => r.record_id === id);
                if (r) overlay.replace({ type: 'rechnung', record: r });
              }}
              empty={{
                text: tx('Alle Rechnungen bezahlt — keine Mahnungen'),
                action: {
                  label: tx('Neue Rechnung'),
                  onClick: () => { setRechnungDefaults(undefined); setEditingRechnung(undefined); setRechnungDialogOpen(true); },
                },
              }}
            />

            {/* Jahresinspektion Schnellanlegen */}
            <div className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <IconStarFilled size={16} className="text-primary shrink-0" />
                <h3 className="font-semibold text-sm text-foreground">{tx('Jahresinspektion anlegen')}</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                {tx('Fahrzeug wählen — Auftrag mit Arbeitsbeschreibung wird automatisch vorausgefüllt.')}
              </p>
              <select
                value={selectedFahrzeugId}
                onChange={e => setSelectedFahrzeugId(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">{tx('Fahrzeug auswählen …')}</option>
                {enrichedFahrzeugverwaltung
                  .sort((a, b) => (a.fields.kennzeichen ?? '').localeCompare(b.fields.kennzeichen ?? ''))
                  .map(f => (
                    <option key={f.record_id} value={f.record_id}>
                      {f.fields.kennzeichen} · {f.fields.marke} {f.fields.modell}
                      {f.kundeName ? ` (${f.kundeName})` : ''}
                    </option>
                  ))}
              </select>
              <button
                onClick={openJahresinspektion}
                disabled={!selectedFahrzeugId}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <IconPlus size={16} className="shrink-0" />
                {tx('Jahresinspektion erstellen')}
              </button>
            </div>
          </>
        }
      />

      {/* ─── Overlays ─────────────────────────────────────────────────────── */}
      <RecordOverlayHost
        overlay={overlay}
        render={top => {
          if (top.type === 'auftrag') {
            const a = top.record;
            return (
              <>
                <RecordHeader
                  title={a.fields.auftragsnummer ?? tx('Auftrag')}
                  subtitle={`${a.fahrzeugName || '—'} · ${a.kundeName || '—'}`}
                  badges={
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      a.fields.status?.key === 'abgeschlossen' ? 'bg-success/15 text-success' :
                      a.fields.status?.key === 'in_bearbeitung' ? 'bg-primary/15 text-primary' :
                      a.fields.status?.key === 'offen' ? 'bg-warning/15 text-warning' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {a.fields.status?.label ?? '—'}
                    </span>
                  }
                />
                <AuftragsverwaltungDetails
                  record={a}
                  fahrzeugverwaltungList={fahrzeugverwaltung}
                  onOpenFahrzeugverwaltung={f => overlay.push({ type: 'fahrzeug', record: f })}
                  kundenverwaltungList={kundenverwaltung}
                  onOpenKundenverwaltung={k => overlay.push({ type: 'kunde', record: k })}
                  rechnungsverwaltungList={rechnungsverwaltung}
                  onOpenRechnungsverwaltung={r => {
                    const enriched = enrichedRechnungsverwaltung.find(er => er.record_id === r.record_id);
                    if (enriched) overlay.push({ type: 'rechnung', record: enriched });
                  }}
                  onAddRechnungsverwaltung={() => {
                    const kundeId = extractRecordId(a.fields.kunde);
                    setRechnungDefaults({
                      auftrag: a.record_id,
                      kunde: kundeId ?? undefined,
                      rechnungsdatum: format(clock, 'yyyy-MM-dd'),
                      faelligkeitsdatum: format(new Date(clock.getTime() + 14 * 86400000), 'yyyy-MM-dd'),
                      zahlungsstatus: 'offen',
                      mwst_satz: 'mwst_19',
                    });
                    setEditingRechnung(undefined);
                    setRechnungDialogOpen(true);
                  }}
                />
              </>
            );
          }
          if (top.type === 'rechnung') {
            const r = top.record;
            return (
              <>
                <RecordHeader
                  title={r.fields.rechnungsnummer ?? tx('Rechnung')}
                  subtitle={`${r.kundeName || '—'} · ${formatCurrency(r.fields.gesamtbetrag)}`}
                  badges={
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.fields.zahlungsstatus?.key === 'bezahlt' ? 'bg-success/15 text-success' :
                      r.fields.zahlungsstatus?.key === 'ueberfaellig' ? 'bg-destructive/15 text-destructive' :
                      r.fields.zahlungsstatus?.key === 'offen' ? 'bg-warning/15 text-warning' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {r.fields.zahlungsstatus?.label ?? '—'}
                    </span>
                  }
                />
                <RechnungsverwaltungDetails
                  record={r}
                  kundenverwaltungList={kundenverwaltung}
                  onOpenKundenverwaltung={k => overlay.push({ type: 'kunde', record: k })}
                  auftragsverwaltungList={auftragsverwaltung}
                  onOpenAuftragsverwaltung={a => {
                    const enriched = enrichedAuftragsverwaltung.find(ea => ea.record_id === a.record_id);
                    if (enriched) overlay.push({ type: 'auftrag', record: enriched });
                  }}
                />
              </>
            );
          }
          if (top.type === 'fahrzeug') {
            const f = top.record;
            const enriched = enrichedFahrzeugverwaltung.find(ef => ef.record_id === f.record_id) ?? { ...f, kundeName: '' };
            return (
              <>
                <RecordHeader
                  title={f.fields.kennzeichen ?? tx('Fahrzeug')}
                  subtitle={`${f.fields.marke ?? ''} ${f.fields.modell ?? ''} · ${enriched.kundeName || '—'}`}
                />
                <FahrzeugverwaltungDetails
                  record={f}
                  kundenverwaltungList={kundenverwaltung}
                  onOpenKundenverwaltung={k => overlay.push({ type: 'kunde', record: k })}
                  auftragsverwaltungList={auftragsverwaltung}
                  onOpenAuftragsverwaltung={a => {
                    const enrichedA = enrichedAuftragsverwaltung.find(ea => ea.record_id === a.record_id);
                    if (enrichedA) overlay.push({ type: 'auftrag', record: enrichedA });
                  }}
                  onAddAuftragsverwaltung={() => {
                    const kundeId = extractRecordId(f.fields.kunde);
                    setAuftragDefaults({
                      fahrzeug: f.record_id,
                      kunde: kundeId ?? undefined,
                      status: 'offen',
                    });
                    setEditingAuftrag(undefined);
                    setAuftragDialogOpen(true);
                  }}
                />
              </>
            );
          }
          if (top.type === 'kunde') {
            const k = top.record;
            return (
              <>
                <RecordHeader
                  title={`${k.fields.vorname ?? ''} ${k.fields.nachname ?? ''}`.trim() || tx('Kunde')}
                  subtitle={k.fields.telefon ?? k.fields.email ?? undefined}
                />
                <KundenverwaltungDetails
                  record={k}
                  fahrzeugverwaltungList={fahrzeugverwaltung}
                  onOpenFahrzeugverwaltung={f => overlay.push({ type: 'fahrzeug', record: f })}
                  onAddFahrzeugverwaltung={() => {
                    setFahrzeugDefaults({ kunde: k.record_id });
                    setEditingFahrzeug(undefined);
                    setFahrzeugDialogOpen(true);
                  }}
                  auftragsverwaltungList={auftragsverwaltung}
                  onOpenAuftragsverwaltung={a => {
                    const enrichedA = enrichedAuftragsverwaltung.find(ea => ea.record_id === a.record_id);
                    if (enrichedA) overlay.push({ type: 'auftrag', record: enrichedA });
                  }}
                  onAddAuftragsverwaltung={() => {
                    setAuftragDefaults({ kunde: k.record_id, status: 'offen' });
                    setEditingAuftrag(undefined);
                    setAuftragDialogOpen(true);
                  }}
                  rechnungsverwaltungList={rechnungsverwaltung}
                  onOpenRechnungsverwaltung={r => {
                    const enriched = enrichedRechnungsverwaltung.find(er => er.record_id === r.record_id);
                    if (enriched) overlay.push({ type: 'rechnung', record: enriched });
                  }}
                  onAddRechnungsverwaltung={() => {
                    setRechnungDefaults({
                      kunde: k.record_id,
                      zahlungsstatus: 'offen',
                      mwst_satz: 'mwst_19',
                      rechnungsdatum: format(clock, 'yyyy-MM-dd'),
                      faelligkeitsdatum: format(new Date(clock.getTime() + 14 * 86400000), 'yyyy-MM-dd'),
                    });
                    setEditingRechnung(undefined);
                    setRechnungDialogOpen(true);
                  }}
                />
              </>
            );
          }
          return null;
        }}
        onEdit={top => {
          if (top.type === 'auftrag') {
            setEditingAuftrag(top.record);
            setAuftragDefaults(top.record.fields as AuftragsverwaltungDialogDefaults);
            setAuftragDialogOpen(true);
          } else if (top.type === 'rechnung') {
            setEditingRechnung(top.record);
            setRechnungDefaults(top.record.fields as RechnungsverwaltungDialogDefaults);
            setRechnungDialogOpen(true);
          } else if (top.type === 'fahrzeug') {
            setEditingFahrzeug(top.record);
            setFahrzeugDefaults(top.record.fields as FahrzeugverwaltungDialogDefaults);
            setFahrzeugDialogOpen(true);
          } else if (top.type === 'kunde') {
            setKundeDialogOpen(true);
          }
        }}
        footer={top => {
          if (top.type === 'auftrag') {
            const a = top.record;
            const statusKey = a.fields.status?.key;
            if (statusKey === 'offen') {
              return { label: tx('In Bearbeitung nehmen'), onClick: () => advanceAuftragStatus(a) };
            }
            if (statusKey === 'in_bearbeitung') {
              return { label: tx('Als abgeschlossen markieren'), onClick: () => advanceAuftragStatus(a) };
            }
          }
          if (top.type === 'rechnung') {
            const r = top.record;
            const status = r.fields.zahlungsstatus?.key;
            if (status === 'offen' || status === 'ueberfaellig' || status === 'teilbezahlt') {
              return { label: tx('✓ Als bezahlt markieren'), onClick: () => markRechnungBezahlt(r) };
            }
          }
          return undefined;
        }}
      />

      {/* ─── Dialogs ──────────────────────────────────────────────────────── */}
      <AuftragsverwaltungDialog
        open={auftragDialogOpen}
        onClose={() => { setAuftragDialogOpen(false); setEditingAuftrag(undefined); setAuftragDefaults(undefined); }}
        onSubmit={async fields => {
          if (editingAuftrag) {
            await LivingAppsService.updateAuftragsverwaltungEntry(editingAuftrag.record_id, fields);
          } else {
            await LivingAppsService.createAuftragsverwaltungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={auftragDefaults}
        recordId={editingAuftrag?.record_id}
        fahrzeugverwaltungList={fahrzeugverwaltung}
        kundenverwaltungList={kundenverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Auftragsverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Auftragsverwaltung']}
      />

      <RechnungsverwaltungDialog
        open={rechnungDialogOpen}
        onClose={() => { setRechnungDialogOpen(false); setEditingRechnung(undefined); setRechnungDefaults(undefined); }}
        onSubmit={async fields => {
          if (editingRechnung) {
            await LivingAppsService.updateRechnungsverwaltungEntry(editingRechnung.record_id, fields);
          } else {
            await LivingAppsService.createRechnungsverwaltungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={rechnungDefaults}
        recordId={editingRechnung?.record_id}
        kundenverwaltungList={kundenverwaltung}
        auftragsverwaltungList={auftragsverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Rechnungsverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Rechnungsverwaltung']}
      />

      <FahrzeugverwaltungDialog
        open={fahrzeugDialogOpen}
        onClose={() => { setFahrzeugDialogOpen(false); setEditingFahrzeug(undefined); setFahrzeugDefaults(undefined); }}
        onSubmit={async fields => {
          if (editingFahrzeug) {
            await LivingAppsService.updateFahrzeugverwaltungEntry(editingFahrzeug.record_id, fields);
          } else {
            await LivingAppsService.createFahrzeugverwaltungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={fahrzeugDefaults}
        recordId={editingFahrzeug?.record_id}
        kundenverwaltungList={kundenverwaltung}
        enablePhotoScan={AI_PHOTO_SCAN['Fahrzeugverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Fahrzeugverwaltung']}
      />

      <KundenverwaltungDialog
        open={kundeDialogOpen}
        onClose={() => setKundeDialogOpen(false)}
        onSubmit={async fields => {
          await LivingAppsService.createKundenverwaltungEntry(fields);
          fetchAll();
        }}
        enablePhotoScan={AI_PHOTO_SCAN['Kundenverwaltung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Kundenverwaltung']}
      />
    </div>
  );
}
