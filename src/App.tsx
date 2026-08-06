import '@/lib/sentry';
import '@/lib/stale-bundle';
import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { ActionsProvider } from '@/context/ActionsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ErrorBusProvider } from '@/components/ErrorBus';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import PublicPagesAdmin from '@/pages/PublicPagesAdmin';
import KundenverwaltungPage from '@/pages/KundenverwaltungPage';
import KundenverwaltungDetailPage from '@/pages/KundenverwaltungDetailPage';
import FahrzeugverwaltungPage from '@/pages/FahrzeugverwaltungPage';
import FahrzeugverwaltungDetailPage from '@/pages/FahrzeugverwaltungDetailPage';
import AuftragsverwaltungPage from '@/pages/AuftragsverwaltungPage';
import AuftragsverwaltungDetailPage from '@/pages/AuftragsverwaltungDetailPage';
import RechnungsverwaltungPage from '@/pages/RechnungsverwaltungPage';
import RechnungsverwaltungDetailPage from '@/pages/RechnungsverwaltungDetailPage';
// <custom:imports>
const IntentJahresinspektionPage = lazy(() => import('@/pages/intents/JahresinspektionPage'));
const IntentRechnungPdfPage = lazy(() => import('@/pages/intents/RechnungPdfPage'));
// </custom:imports>

// Lazy: public pages live outside <Layout> and only load on /#/public/:slug —
// dashboard users never pay for them, anonymous visitors skip the dashboard.
const PublicPage = lazy(() => import('@/pages/public/PublicPage'));

export default function App() {
  return (
    <ErrorBoundary>
      <ErrorBusProvider>
        <HashRouter>
          <ActionsProvider>
            <Routes>
              <Route path="public/:slug" element={<Suspense fallback={null}><PublicPage /></Suspense>} />
              <Route element={<Layout />}>
                <Route index element={<DashboardOverview />} />
                <Route path="kundenverwaltung" element={<KundenverwaltungPage />} />
                <Route path="kundenverwaltung/:id" element={<KundenverwaltungDetailPage />} />
                <Route path="fahrzeugverwaltung" element={<FahrzeugverwaltungPage />} />
                <Route path="fahrzeugverwaltung/:id" element={<FahrzeugverwaltungDetailPage />} />
                <Route path="auftragsverwaltung" element={<AuftragsverwaltungPage />} />
                <Route path="auftragsverwaltung/:id" element={<AuftragsverwaltungDetailPage />} />
                <Route path="rechnungsverwaltung" element={<RechnungsverwaltungPage />} />
                <Route path="rechnungsverwaltung/:id" element={<RechnungsverwaltungDetailPage />} />
                <Route path="admin" element={<AdminPage />} />
                <Route path="verwaltung/oeffentliche-seiten" element={<PublicPagesAdmin />} />
                {/* <custom:routes> */}
                <Route path="intents/jahresinspektion" element={<Suspense fallback={null}><IntentJahresinspektionPage /></Suspense>} />
                <Route path="intents/rechnung-pdf" element={<Suspense fallback={null}><IntentRechnungPdfPage /></Suspense>} />
                {/* </custom:routes> */}
              </Route>
            </Routes>
          </ActionsProvider>
        </HashRouter>
      </ErrorBusProvider>
    </ErrorBoundary>
  );
}
