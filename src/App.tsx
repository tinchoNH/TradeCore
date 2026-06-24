import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppProvider } from './contexts/AppContext';
import { LoginPage } from './components/auth/LoginPage';
import { OnboardingWizard } from './components/auth/OnboardingWizard';
import { Layout } from './components/layout/Layout';
import { ToastContainer } from './components/shared/Toast';
import { useOnboarding } from './hooks/useOnboarding';

// Pages
import { Home } from './pages/Home';
import { PortfolioDashboard } from './pages/portfolio/PortfolioDashboard';
import { Positions } from './pages/portfolio/Positions';
import { Movements } from './pages/portfolio/Movements';
import { Dividends } from './pages/portfolio/Dividends';
import { Thesis } from './pages/portfolio/Thesis';
import { PortfolioSettings } from './pages/portfolio/PortfolioSettings';
import { TradingDashboard } from './pages/trading/TradingDashboard';
import { NewTrade } from './pages/trading/NewTrade';
import { TradeHistory } from './pages/trading/TradeHistory';
import { TradingAnalysis } from './pages/trading/TradingAnalysis';
import { DailySession } from './pages/trading/DailySession';
import { TradingRules } from './pages/trading/TradingRules';
import { GoalsToday } from './pages/goals/GoalsToday';
import { GoalsCalendar } from './pages/goals/GoalsCalendar';
import { GoalsStats } from './pages/goals/GoalsStats';
import { GoalsSettings } from './pages/goals/GoalsSettings';

function AppRoutes() {
  const { user, loading } = useAuth();
  const { needsOnboarding, markDone } = useOnboarding();

  if (loading || needsOnboarding === null) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <LoginPage />;
  if (needsOnboarding) return <OnboardingWizard onDone={markDone} />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Portfolio */}
        <Route path="/portfolio" element={<PortfolioDashboard />} />
        <Route path="/portfolio/positions" element={<Positions />} />
        <Route path="/portfolio/movements" element={<Movements />} />
        <Route path="/portfolio/dividends" element={<Dividends />} />
        <Route path="/portfolio/thesis" element={<Thesis />} />
        <Route path="/portfolio/settings" element={<PortfolioSettings />} />

        {/* Trading */}
        <Route path="/trading" element={<TradingDashboard />} />
        <Route path="/trading/new" element={<NewTrade />} />
        <Route path="/trading/history" element={<TradeHistory />} />
        <Route path="/trading/analysis" element={<TradingAnalysis />} />
        <Route path="/trading/session" element={<DailySession />} />
        <Route path="/trading/rules" element={<TradingRules />} />

        {/* Goals */}
        <Route path="/goals" element={<GoalsToday />} />
        <Route path="/goals/calendar" element={<GoalsCalendar />} />
        <Route path="/goals/stats" element={<GoalsStats />} />
        <Route path="/goals/settings" element={<GoalsSettings />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <AppRoutes />
          <ToastContainer />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
