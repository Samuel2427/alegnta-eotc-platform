import { Layout } from './components/Layout.tsx';
import { VerifyReceiptModal } from './components/VerifyReceiptModal.tsx';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { CharityPage } from './pages/CharityPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { ReportsPortalPage } from './pages/ReportsPortalPage.tsx';
import { SundaySchoolPage } from './pages/SundaySchoolPage.tsx';
import { TitheOfferingPage } from './pages/TitheOfferingPage.tsx';

function PageContent() {
  const { page } = useApp();

  if (page === 'login') {
    return (
      <>
        <LoginPage />
        <VerifyReceiptModal />
      </>
    );
  }

  const renderInner = () => {
    switch (page) {
      case 'home':
        return <HomePage />;
      case 'tithe':
        return <TitheOfferingPage />;
      case 'charity':
        return <CharityPage />;
      case 'sundaySchool':
        return <SundaySchoolPage />;
      case 'reports':
        return <ReportsPortalPage initialTab="reports" />;
      case 'portal':
        return <ReportsPortalPage initialTab="portal" />;
      default:
        return <HomePage />;
    }
  };

  return <Layout>{renderInner()}</Layout>;
}

export function App() {
  return (
    <AppProvider>
      <PageContent />
    </AppProvider>
  );
}

export default App;
