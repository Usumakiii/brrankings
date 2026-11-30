import { Navigate, Route, Routes } from 'react-router-dom';

import { AdminLayout } from '@/admin/AdminLayout';
import { AdminSection } from '@/admin/AdminSection';
import { SiteTextsEditor } from '@/admin/SiteTextsEditor';
import { PublicLayout } from '@/components/site/PublicLayout';
import { Toaster } from '@/components/ui/toaster';
import { CompetitionsPage } from '@/pages/CompetitionsPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { RulesPage } from '@/pages/RulesPage';
import { TopsPage } from '@/pages/TopsPage';

export default function App(): React.ReactNode {
  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/competicoes" element={<CompetitionsPage />} />
          <Route path="/tops" element={<TopsPage />} />
          <Route path="/regras" element={<RulesPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/times" replace />} />
          <Route path="textos" element={<SiteTextsEditor />} />
          <Route path=":section" element={<AdminSection />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}
