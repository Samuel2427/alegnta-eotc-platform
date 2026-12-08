import { Layout } from './components/Layout.tsx';
import { VerifyReceiptModal } from './components/VerifyReceiptModal.tsx';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { CharityPage } from './pages/CharityPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { ReportsPortalPage } from './pages/ReportsPortalPage.tsx';
import { SundaySchoolPage } from './pages/SundaySchoolPage.tsx';
import { TitheOfferingPage } from './pages/TitheOfferingPage.tsx';

function PageContent() {
  const { page, user } = useApp();
  const isStaff = Boolean(
    user && ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(user.role),
  );

  if (page === 'login' || (!user && page !== 'home')) {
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
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'reports':
        return isStaff ? <ReportsPortalPage initialTab="reports" /> : <HomePage />;
      case 'portal':
        return isStaff ? <ReportsPortalPage initialTab="portal" /> : <HomePage />;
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
