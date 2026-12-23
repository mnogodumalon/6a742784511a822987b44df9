/**
 * Rechnung PDF generieren — 2-Schritt-Wizard.
 * Steps: 1) Rechnung wählen → 2) PDF generieren & ablegen.
 * Reads: rechnungsverwaltung, kundenverwaltung, auftragsverwaltung.
 * Writes: AI-generierten Rechnungstext als Text-Dateianhang (uploadAttachment wenn verfügbar,
 *         sonst Anzeige des generierten Texts zur manuellen Verwendung).
 * Composes: IntentWizardShell, EntitySelectStep, StatusBadge.
 */
import { useState } from 'react';
import { IntentWizardShell } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StatusBadge } from '@/components/blocks/StatusBadge';
import { Button } from '@/components/ui/button';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { EnrichedRechnungsverwaltung } from '@/types/enriched';
import { enrichRechnungsverwaltung } from '@/lib/enrich';
import { LivingAppsService } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { chatCompletion } from '@/lib/ai';
import { IconFileText, IconCheck, IconAlertCircle, IconLoader2 } from '@tabler/icons-react';
import { tx } from '@/i18n';

export default function RechnungPdfPage() {
  const { rechnungsverwaltung, kundenverwaltungMap, auftragsverwaltungMap, loading, error, fetchAll } = useDashboardData();

  const [step, setStep] = useState(1);
  const [selectedRechnung, setSelectedRechnung] = useState<EnrichedRechnungsverwaltung | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const enrichedRechnungen = enrichRechnungsverwaltung(rechnungsverwaltung, { kundenverwaltungMap, auftragsverwaltungMap });

  const handleSelectRechnung = (id: string) => {
    const found = enrichedRechnungen.find(r => r.record_id === id) ?? null;
    setSelectedRechnung(found);
    setGeneratedText(null);
    setGenerateError(null);
    setDone(false);
    setStep(2);
  };

  const handleReset = () => {
    setSelectedRechnung(null);
    setGeneratedText(null);
    setGenerateError(null);
    setDone(false);
    setStep(1);
  };

  const handleGenerate = async () => {
    if (!selectedRechnung) return;
    setGenerating(true);
    setGenerateError(null);

    try {
      const pdfText = await chatCompletion([
        {
          role: 'user',
          content: tx`Erstelle einen formellen Rechnungstext für folgende Daten:\nRechnungsnummer: ${selectedRechnung.fields.rechnungsnummer}\nKunde: ${selectedRechnung.kundeName}\nRechnungsdatum: ${formatDate(selectedRechnung.fields.rechnungsdatum)}\nFälligkeitsdatum: ${formatDate(selectedRechnung.fields.faelligkeitsdatum)}\nNettobetrag: ${selectedRechnung.fields.nettobetrag} €\nMwSt.-Betrag: ${selectedRechnung.fields.mwst_betrag ?? 0} €\nGesamtbetrag: ${selectedRechnung.fields.gesamtbetrag} €\nZahlungsstatus: ${selectedRechnung.fields.zahlungsstatus?.label ?? ''}\n\nGib nur den formellen Rechnungstext aus, kein JSON, keine Erklärungen.`,
        },
      ]);

      const blob = new Blob([pdfText], { type: 'text/plain' });
      const file = new File([blob], tx`Rechnung-${selectedRechnung.fields.rechnungsnummer}.txt`, { type: 'text/plain' });

      const uploadFn = (LivingAppsService as unknown as Record<string, unknown>)['uploadAttachment'];
      if (typeof uploadFn === 'function') {
        await (uploadFn as (entity: string, recordId: string, file: File) => Promise<unknown>)(
          'rechnungsverwaltung',
          selectedRechnung.record_id,
          file,
        );
        await fetchAll();
        setDone(true);
        window.location.hash = '/';
      } else {
        // uploadAttachment not available — show the generated text for manual use
        setGeneratedText(pdfText);
      }
    } catch (e) {
      setGenerateError(e instanceof Error ? e.message : tx('Unbekannter Fehler beim Generieren.'));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <IntentWizardShell
      title={tx('Rechnung als PDF ablegen')}
      subtitle={tx('Rechnungstext per KI generieren und als Anhang speichern')}
      steps={[{ label: tx('Rechnung') }, { label: tx('PDF erstellen') }]}
      currentStep={step}
      onStepChange={setStep}
      loading={loading}
      error={error}
      onRetry={fetchAll}
    >
      {/* Step 1: Rechnung wählen */}
      {step === 1 && (
        <EntitySelectStep
          items={enrichedRechnungen.map(r => ({
            id: r.record_id,
            title: r.fields.rechnungsnummer ?? tx('(ohne Nummer)'),
            subtitle: `${r.kundeName} — ${r.fields.gesamtbetrag != null ? r.fields.gesamtbetrag.toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €' : '—'}`,
            status: r.fields.zahlungsstatus
              ? { key: r.fields.zahlungsstatus.key, label: r.fields.zahlungsstatus.label }
              : undefined,
            icon: <IconFileText size={20} className="text-primary" />,
          }))}
          onSelect={handleSelectRechnung}
          searchPlaceholder={tx('Rechnung suchen …')}
          emptyText={tx('Keine Rechnungen gefunden.')}
        />
      )}

      {/* Step 2: PDF generieren & ablegen */}
      {step === 2 && (
        selectedRechnung ? (
          <div className="space-y-6">
            {/* Rechnungsvorschau */}
            <div className="rounded-2xl border bg-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h2 className="text-base font-semibold text-foreground">
                  {tx('Rechnung')} {selectedRechnung.fields.rechnungsnummer ?? '—'}
                </h2>
                {selectedRechnung.fields.zahlungsstatus && (
                  <StatusBadge
                    statusKey={selectedRechnung.fields.zahlungsstatus.key}
                    label={selectedRechnung.fields.zahlungsstatus.label}
                  />
                )}
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">{tx('Kunde')}</dt>
                  <dd className="font-medium text-foreground">{selectedRechnung.kundeName || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{tx('Rechnungsdatum')}</dt>
                  <dd className="font-medium text-foreground">{formatDate(selectedRechnung.fields.rechnungsdatum) || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{tx('Fälligkeitsdatum')}</dt>
                  <dd className="font-medium text-foreground">{formatDate(selectedRechnung.fields.faelligkeitsdatum) || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{tx('Nettobetrag')}</dt>
                  <dd className="font-medium text-foreground">
                    {selectedRechnung.fields.nettobetrag != null
                      ? selectedRechnung.fields.nettobetrag.toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €'
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{tx('MwSt.-Betrag')}</dt>
                  <dd className="font-medium text-foreground">
                    {(selectedRechnung.fields.mwst_betrag ?? 0).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{tx('Gesamtbetrag')}</dt>
                  <dd className="font-semibold text-foreground text-base">
                    {selectedRechnung.fields.gesamtbetrag != null
                      ? selectedRechnung.fields.gesamtbetrag.toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €'
                      : '—'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Fehler */}
            {generateError && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                <IconAlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{generateError}</span>
              </div>
            )}

            {/* Generierter Text (Fallback wenn uploadAttachment nicht verfügbar) */}
            {generatedText && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {tx('Der Anhang konnte nicht automatisch gespeichert werden. Kopiere den generierten Text und lege ihn manuell als Anhang ab.')}
                </p>
                <pre className="rounded-xl border bg-secondary p-4 text-xs text-foreground whitespace-pre-wrap overflow-auto max-h-64">
                  {generatedText}
                </pre>
              </div>
            )}

            {/* Aktionsbereich */}
            <div className="flex flex-wrap gap-3 items-center">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                disabled={generating}
              >
                {tx('Andere Rechnung wählen')}
              </Button>

              {!generatedText && !done && (
                <Button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="gap-2"
                >
                  {generating ? (
                    <>
                      <IconLoader2 size={16} className="animate-spin shrink-0" />
                      {tx('PDF wird erstellt …')}
                    </>
                  ) : (
                    <>
                      <IconFileText size={16} className="shrink-0" />
                      {tx('PDF erstellen und ablegen')}
                    </>
                  )}
                </Button>
              )}

              {generatedText && (
                <Button onClick={handleReset} variant="outline">
                  {tx('Neue PDF erstellen')}
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 space-y-3">
            <p className="text-sm text-muted-foreground">{tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}</p>
            <Button variant="outline" onClick={() => setStep(1)}>{tx('Neu starten')}</Button>
          </div>
        )
      )}

      {/* Erfolgsmeldung (kurzfristig sichtbar vor Weiterleitung) */}
      {done && (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="rounded-full bg-primary/10 p-4">
            <IconCheck size={32} className="text-primary" />
          </div>
          <p className="text-base font-medium text-foreground">{tx('PDF erfolgreich abgelegt!')}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button onClick={handleReset}>{tx('Weitere PDF erstellen')}</Button>
            <a href="#/" className="inline-flex items-center justify-center rounded-md border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm hover:bg-accent">
              {tx('Zurück zum Dashboard')}
            </a>
          </div>
        </div>
      )}
    </IntentWizardShell>
  );
}
