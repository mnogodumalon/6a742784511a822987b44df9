/**
 * Jahresinspektion anlegen — 2-Schritt-Wizard.
 * Steps: 1) Fahrzeug wählen → 2) Termin & Auftrag anlegen.
 * Reads: fahrzeugverwaltung, kundenverwaltung, auftraege, rechnungen.
 * Writes: auftragsverwaltung (createAuftragsverwaltungEntry).
 * Composes: IntentWizardShell, EntitySelectStep.
 */
import { useState } from 'react';
import { format } from 'date-fns';
import { IconCalendar, IconCar, IconCheck, IconAlertCircle } from '@tabler/icons-react';
import { IntentWizardShell } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichFahrzeugverwaltung } from '@/lib/enrich';
import type { EnrichedFahrzeugverwaltung } from '@/types/enriched';
import { LivingAppsService, createRecordUrl, extractRecordId } from '@/services/livingAppsService';
import { APP_IDS, LOOKUP_OPTIONS } from '@/types/app';
import { tx } from '@/i18n';

const PRIORITAET_OPTIONS = LOOKUP_OPTIONS['auftragsverwaltung']?.['prioritaet'] ?? [];

export default function JahresinspektionPage() {
  const { fahrzeugverwaltung, kundenverwaltungMap, auftragsverwaltung, rechnungsverwaltung, loading, error, fetchAll } =
    useDashboardData();

  const enrichedFahrzeuge = enrichFahrzeugverwaltung(fahrzeugverwaltung, { kundenverwaltungMap });

  const [step, setStep] = useState(1);
  const [selectedFahrzeug, setSelectedFahrzeug] = useState<EnrichedFahrzeugverwaltung | null>(null);
  const [wunschtermin, setWunschtermin] = useState('');
  const [auftragsnummer, setAuftragsnummer] = useState('');
  const [prioritaet, setPrioritaet] = useState(PRIORITAET_OPTIONS[1]?.key ?? 'normal');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdAuftragId, setCreatedAuftragId] = useState<string | null>(null);

  const defaultAuftragsnummer = () =>
    'AU-' +
    format(new Date(), 'yyyy-MM-dd') +
    '-' +
    (rechnungsverwaltung.length + auftragsverwaltung.length + 1).toString().padStart(3, '0');

  const handleFahrzeugSelect = (id: string) => {
    const fz = enrichedFahrzeuge.find(f => f.record_id === id) ?? null;
    setSelectedFahrzeug(fz);
    const nr = defaultAuftragsnummer();
    setAuftragsnummer(nr);
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!selectedFahrzeug || !wunschtermin || !auftragsnummer) return;

    // Idempotency guard — if already created, don't duplicate
    if (createdAuftragId) {
      window.location.hash = '/';
      return;
    }

    const kundeId = extractRecordId(selectedFahrzeug.fields.kunde);
    if (!kundeId) {
      setSubmitError(tx('Dem Fahrzeug ist kein Kunde zugeordnet. Bitte zuerst auf der Fahrzeugseite ergänzen.'));
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const result = await LivingAppsService.createAuftragsverwaltungEntry({
        auftragsnummer,
        auftragstyp: 'jahresinspektion',
        arbeitsbeschreibung: tx('Jahresinspektion nach Herstellervorgabe'),
        wunschtermin,
        status: 'offen',
        prioritaet,
        fahrzeug: createRecordUrl(APP_IDS.FAHRZEUGVERWALTUNG, selectedFahrzeug.record_id),
        kunde: createRecordUrl(APP_IDS.KUNDENVERWALTUNG, kundeId),
      });
      setCreatedAuftragId(result.record_id);
      await fetchAll();
      setStep(3);
    } catch (e) {
      setSubmitError(tx('Auftrag konnte nicht angelegt werden. Bitte erneut versuchen.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setSelectedFahrzeug(null);
    setWunschtermin('');
    setAuftragsnummer('');
    setPrioritaet(PRIORITAET_OPTIONS[1]?.key ?? 'normal');
    setSubmitting(false);
    setSubmitError(null);
    setCreatedAuftragId(null);
  };

  return (
    <IntentWizardShell
      title={tx('Jahresinspektion anlegen')}
      subtitle={tx('Fahrzeug wählen und Wunschtermin festlegen')}
      steps={[{ label: tx('Fahrzeug') }, { label: tx('Termin & Auftrag') }, { label: tx('Fertig') }]}
      currentStep={step}
      onStepChange={setStep}
      loading={loading}
      error={error}
      onRetry={fetchAll}
    >
      {/* Step 1: Fahrzeug wählen */}
      {step === 1 && (
        <EntitySelectStep
          items={enrichedFahrzeuge.map(fz => ({
            id: fz.record_id,
            title: [fz.fields.kennzeichen, fz.fields.marke, fz.fields.modell]
              .filter(Boolean)
              .join(' · '),
            subtitle: fz.kundeName ?? undefined,
            icon: <IconCar size={20} className="text-primary" />,
            stats: fz.fields.kilometerstand
              ? [{ label: tx('km'), value: fz.fields.kilometerstand.toLocaleString('de-DE') }]
              : [],
          }))}
          onSelect={handleFahrzeugSelect}
          searchPlaceholder={tx('Kennzeichen, Marke oder Modell suchen …')}
          emptyText={tx('Kein Fahrzeug gefunden')}
          emptyIcon={<IconCar size={32} className="text-muted-foreground" />}
        />
      )}

      {/* Step 2: Termin & Auftrag */}
      {step === 2 && (
        selectedFahrzeug ? (
          <div className="space-y-6 max-w-lg mx-auto">
            {/* Fahrzeug-Zusammenfassung */}
            <div className="rounded-2xl border bg-card p-4 flex items-center gap-3">
              <IconCar size={24} className="text-primary shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold truncate">
                  {[selectedFahrzeug.fields.kennzeichen, selectedFahrzeug.fields.marke, selectedFahrzeug.fields.modell]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {selectedFahrzeug.kundeName && (
                  <p className="text-sm text-muted-foreground truncate">{selectedFahrzeug.kundeName}</p>
                )}
              </div>
              <button
                className="ml-auto text-xs text-muted-foreground underline shrink-0"
                onClick={() => setStep(1)}
              >
                {tx('Ändern')}
              </button>
            </div>

            {/* Wunschtermin */}
            <div className="space-y-2">
              <Label htmlFor="wunschtermin" className="flex items-center gap-1.5">
                <IconCalendar size={16} className="shrink-0" />
                {tx('Wunschtermin')}
              </Label>
              <Input
                id="wunschtermin"
                type="datetime-local"
                value={wunschtermin}
                onChange={e => setWunschtermin(e.target.value)}
              />
            </div>

            {/* Auftragsnummer */}
            <div className="space-y-2">
              <Label htmlFor="auftragsnummer">{tx('Auftragsnummer')}</Label>
              <Input
                id="auftragsnummer"
                type="text"
                value={auftragsnummer}
                onChange={e => setAuftragsnummer(e.target.value)}
                placeholder={tx('AU-YYYY-MM-DD-001')}
              />
              <p className="text-xs text-muted-foreground">{tx('Automatisch vorgeschlagen — kann manuell geändert werden.')}</p>
            </div>

            {/* Priorität */}
            <div className="space-y-2">
              <Label>{tx('Priorität')}</Label>
              <div className="flex gap-2 flex-wrap">
                {PRIORITAET_OPTIONS.map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => setPrioritaet(opt.key)}
                    className={`px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
                      prioritaet === opt.key
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-foreground border-border hover:bg-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Fehler */}
            {submitError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 flex items-start gap-2 text-sm text-destructive">
                <IconAlertCircle size={16} className="shrink-0 mt-0.5" />
                {submitError}
              </div>
            )}

            {/* Aktionen */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="flex-1 sm:flex-none"
              >
                {tx('Zurück')}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting || !wunschtermin || !auftragsnummer}
                className="flex-1"
              >
                {submitting ? tx('Auftrag wird angelegt …') : tx('Auftrag anlegen')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 space-y-3">
            <p className="text-sm text-muted-foreground">{tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}</p>
            <Button variant="outline" onClick={() => setStep(1)}>{tx('Neu starten')}</Button>
          </div>
        )
      )}

      {/* Step 3: Fertig */}
      {step === 3 && (
        createdAuftragId ? (
          <div className="text-center py-12 space-y-6 max-w-md mx-auto">
            <div className="flex justify-center">
              <div className="rounded-full bg-primary/10 p-5">
                <IconCheck size={48} className="text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">{tx('Auftrag angelegt!')}</h2>
              <p className="text-muted-foreground text-sm">
                {tx('Die Jahresinspektion für')}{' '}
                <span className="font-medium text-foreground">
                  {[
                    selectedFahrzeug?.fields.kennzeichen,
                    selectedFahrzeug?.fields.marke,
                    selectedFahrzeug?.fields.modell,
                  ]
                    .filter(Boolean)
                    .join(' ')}
                </span>{' '}
                {tx('wurde erfolgreich erfasst.')}
              </p>
              {wunschtermin && (
                <p className="text-sm text-muted-foreground">
                  {tx('Wunschtermin:')}{' '}
                  <span className="font-medium text-foreground">
                    {format(new Date(wunschtermin), "dd.MM.yyyy 'um' HH:mm 'Uhr'")}
                  </span>
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={handleReset} variant="outline">
                {tx('Neue Jahresinspektion')}
              </Button>
              <Button asChild>
                <a href="#/">{tx('Zurück zum Dashboard')}</a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 space-y-3">
            <p className="text-sm text-muted-foreground">{tx('Dieser Schritt braucht die Auswahl aus Schritt 2.')}</p>
            <Button variant="outline" onClick={() => setStep(2)}>{tx('Zurück')}</Button>
          </div>
        )
      )}
    </IntentWizardShell>
  );
}
