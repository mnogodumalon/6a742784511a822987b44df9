import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Kundenverwaltung, Fahrzeugverwaltung, Auftragsverwaltung, Rechnungsverwaltung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

/** Dashboard data + the OPTIMISTIC-WRITE API.
 *
 *  The per-entity setters (`set<Entity>`) are exported for exactly one job:
 *  optimistic updates on drag writes (onEventDrop / onEventResize /
 *  onCardMove). Call the setter FIRST — the bar/card lands instantly — then
 *  fire the PATCH in the background and call `fetchAll()` ONLY in the catch.
 *  Never await the PATCH before updating state (the UI freezes for the full
 *  round-trip on every drag) and never refetch after a successful write.
 *  There is no other mechanism (no `__optimistic`, no `mutate`).
 */
export function useDashboardData() {
  const [kundenverwaltung, setKundenverwaltung] = useState<Kundenverwaltung[]>([]);
  const [fahrzeugverwaltung, setFahrzeugverwaltung] = useState<Fahrzeugverwaltung[]>([]);
  const [auftragsverwaltung, setAuftragsverwaltung] = useState<Auftragsverwaltung[]>([]);
  const [rechnungsverwaltung, setRechnungsverwaltung] = useState<Rechnungsverwaltung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [kundenverwaltungData, fahrzeugverwaltungData, auftragsverwaltungData, rechnungsverwaltungData] = await Promise.all([
        LivingAppsService.getKundenverwaltung(),
        LivingAppsService.getFahrzeugverwaltung(),
        LivingAppsService.getAuftragsverwaltung(),
        LivingAppsService.getRechnungsverwaltung(),
      ]);
      setKundenverwaltung(kundenverwaltungData);
      setFahrzeugverwaltung(fahrzeugverwaltungData);
      setAuftragsverwaltung(auftragsverwaltungData);
      setRechnungsverwaltung(rechnungsverwaltungData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    async function silentRefresh() {
      try {
        const [kundenverwaltungData, fahrzeugverwaltungData, auftragsverwaltungData, rechnungsverwaltungData] = await Promise.all([
          LivingAppsService.getKundenverwaltung(),
          LivingAppsService.getFahrzeugverwaltung(),
          LivingAppsService.getAuftragsverwaltung(),
          LivingAppsService.getRechnungsverwaltung(),
        ]);
        setKundenverwaltung(kundenverwaltungData);
        setFahrzeugverwaltung(fahrzeugverwaltungData);
        setAuftragsverwaltung(auftragsverwaltungData);
        setRechnungsverwaltung(rechnungsverwaltungData);
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    window.addEventListener('dashboard-refresh', handleRefresh);
    return () => window.removeEventListener('dashboard-refresh', handleRefresh);
  }, []);

  const kundenverwaltungMap = useMemo(() => {
    const m = new Map<string, Kundenverwaltung>();
    kundenverwaltung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kundenverwaltung]);

  const fahrzeugverwaltungMap = useMemo(() => {
    const m = new Map<string, Fahrzeugverwaltung>();
    fahrzeugverwaltung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [fahrzeugverwaltung]);

  const auftragsverwaltungMap = useMemo(() => {
    const m = new Map<string, Auftragsverwaltung>();
    auftragsverwaltung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [auftragsverwaltung]);

  return { kundenverwaltung, setKundenverwaltung, fahrzeugverwaltung, setFahrzeugverwaltung, auftragsverwaltung, setAuftragsverwaltung, rechnungsverwaltung, setRechnungsverwaltung, loading, error, fetchAll, kundenverwaltungMap, fahrzeugverwaltungMap, auftragsverwaltungMap };
}